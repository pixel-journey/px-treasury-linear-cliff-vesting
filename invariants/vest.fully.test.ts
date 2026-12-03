import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isFullyVested, vestProgressBps } from "./vest.ts";

const grant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 1000,
  cliffSec: 100,
  durationSec: 1000,
};

describe("isFullyVested", () => {
  it("is false mid-schedule and true at end", () => {
    assert.equal(isFullyVested(grant, 1500), false);
    assert.equal(vestProgressBps(grant, 1500), 5000n);
    assert.equal(isFullyVested(grant, 2000), true);
    assert.equal(vestProgressBps(grant, 2000), 10000n);
  });
});
