#include <eosio/action.hpp>
#include <eosio/asset.hpp>
#include <eosio/eosio.hpp>
#include <eosio/system.hpp>
#include <string>
#include <tuple>

using namespace eosio;

/**
 * Educational cliff-then-linear token vesting & timelock contract for WAX / Antelope.
 *
 * Teaches:
 * - Multi-index secondary index (by_beneficiary) for querying all grants owned by an account
 * - Permissionless claim() as the Antelope replacement for deprecated deferred transactions:
 *   any crank/helper may call claim(grant_id), and tokens ALWAYS go to grant.beneficiary
 * - __uint128_t floor-linear pro-rata math without intermediate overflow
 * - Optional revocable grants that preserve already-vested balances before clawback
 * - RAM hygiene: erasing completed grant rows once claimed == total
 *
 * Educational example — not deployed on mainnet and not audited.
 */
CONTRACT px_vesting : public contract {
public:
    using contract::contract;

    struct [[eosio::table]] grant_row {
        uint64_t grant_id = 0;
        name beneficiary;
        name token_contract;
        asset total;
        asset claimed;
        uint32_t start_sec = 0;
        uint32_t cliff_sec = 0;
        uint32_t duration_sec = 0;
        bool revocable = false;

        uint64_t primary_key() const { return grant_id; }
        uint64_t by_beneficiary() const { return beneficiary.value; }
    };

    using grants_table = multi_index<
        "grants"_n,
        grant_row,
        indexed_by<"bybenef"_n, const_mem_fun<grant_row, uint64_t, &grant_row::by_beneficiary>>
    >;

    [[eosio::action]]
    void creategrant(
        uint64_t grant_id,
        const name& beneficiary,
        const name& token_contract,
        const asset& total,
        uint32_t start_sec,
        uint32_t cliff_sec,
        uint32_t duration_sec,
        bool revocable
    ) {
        require_auth(get_self());
        check(is_account(beneficiary), "beneficiary account does not exist");
        check(is_account(token_contract), "token contract does not exist");
        check(total.is_valid() && total.amount > 0, "total must be positive");
        check(duration_sec > 0, "duration_sec must be positive");
        check(cliff_sec <= duration_sec, "cliff_sec cannot exceed duration_sec");

        grants_table tbl(get_self(), get_self().value);
        check(tbl.find(grant_id) == tbl.end(), "grant_id already exists");

        tbl.emplace(get_self(), [&](auto& g) {
            g.grant_id = grant_id;
            g.beneficiary = beneficiary;
            g.token_contract = token_contract;
            g.total = total;
            g.claimed = asset{0, total.symbol};
            g.start_sec = start_sec;
            g.cliff_sec = cliff_sec;
            g.duration_sec = duration_sec;
            g.revocable = revocable;
        });
    }

    // Permissionless claim (deferred-transaction alternative):
    // Anyone may trigger claim(grant_id); payout ALWAYS goes to g.beneficiary.
    [[eosio::action]]
    void claim(uint64_t grant_id) {
        grants_table tbl(get_self(), get_self().value);
        auto it = tbl.find(grant_id);
        check(it != tbl.end(), "grant not found");

        const uint32_t now = current_time_point().sec_since_epoch();
        const int64_t vested = vested_amount(*it, now);
        check(vested > it->claimed.amount, "nothing claimable yet");

        const int64_t payout_amt = vested - it->claimed.amount;
        const asset payout{payout_amt, it->total.symbol};
        const name recipient = it->beneficiary;
        const name token_contract = it->token_contract;

        if (vested == it->total.amount) {
            tbl.erase(it); // RAM hygiene: remove completed grant
        } else {
            tbl.modify(it, same_payer, [&](auto& g) {
                g.claimed.amount = vested;
            });
        }

        action(
            permission_level{get_self(), "active"_n},
            token_contract,
            "transfer"_n,
            std::make_tuple(get_self(), recipient, payout, std::string("vesting claim"))
        ).send();
    }

    [[eosio::action]]
    void revoke(uint64_t grant_id) {
        require_auth(get_self());
        grants_table tbl(get_self(), get_self().value);
        auto it = tbl.find(grant_id);
        check(it != tbl.end(), "grant not found");
        check(it->revocable, "grant is not revocable");

        const uint32_t now = current_time_point().sec_since_epoch();
        const int64_t vested = vested_amount(*it, now);
        check(vested < it->total.amount, "grant is already fully vested");

        if (vested == it->claimed.amount) {
            tbl.erase(it);
        } else {
            // Preserve all already-vested tokens for the beneficiary; only unvested tokens are clawed back.
            tbl.modify(it, same_payer, [&](auto& g) {
                g.total.amount = vested;
                g.revocable = false;
            });
        }
    }

private:
    static int64_t vested_amount(const grant_row& g, uint32_t now) {
        if (now < g.start_sec) return 0;
        const uint64_t elapsed = static_cast<uint64_t>(now - g.start_sec);
        if (elapsed < static_cast<uint64_t>(g.cliff_sec)) return 0;
        if (elapsed >= static_cast<uint64_t>(g.duration_sec)) return g.total.amount;

        const __uint128_t num = static_cast<__uint128_t>(g.total.amount) * elapsed;
        const __uint128_t q = num / static_cast<__uint128_t>(g.duration_sec);
        return static_cast<int64_t>(q);
    }
};
