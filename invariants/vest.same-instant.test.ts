import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { assertGrant, isFullyVested, vestedAmount } from "./vest.ts";

const grant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 1000,
  cliffSec: 100,
  durationSec: 100,
};

describe("a cliff that equals the duration has no partial second", () => {
  it("pays 0 at 1099 and the whole total at 1100", () => {
    assert.equal(vestedAmount(grant, 1099), 0n);
    assert.equal(vestedAmount(grant, 1100), 1000n);
    assert.equal(isFullyVested(grant, 1100), true);
    assert.throws(
      () => assertGrant({ ...grant, durationSec: 0 }),
      /durationSec must be positive/,
    );
  });
});
