import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { claimVested, isNothingClaimed, type VestGrant } from "./vest.ts";

const grant: VestGrant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 0,
  cliffSec: 0,
  durationSec: 100,
};

describe("isNothingClaimed", () => {
  it("is true until claimVested moves claimed", () => {
    assert.equal(isNothingClaimed(grant), true);
    const after = claimVested(grant, 100, "bob");
    assert.equal(after.payout, 1000n);
    assert.equal(isNothingClaimed(after.grant), false);
  });
});
