import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isClaimable, isFullyVested, secondsUntilCliff } from "./vest.ts";

const grant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 1000,
  cliffSec: 100,
  durationSec: 1000,
};

describe("isClaimable", () => {
  it("is false before cliff and true after the schedule ends", () => {
    assert.equal(secondsUntilCliff(grant, 1050), 50);
    assert.equal(isClaimable(grant, 1050), false);
    assert.equal(isFullyVested(grant, 2000), true);
    assert.equal(isClaimable(grant, 2000), true);
  });
});
