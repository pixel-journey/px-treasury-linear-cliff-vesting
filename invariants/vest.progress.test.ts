import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { vestProgressBps, type VestGrant } from "./vest.ts";

const base: VestGrant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 0,
  cliffSec: 100,
  durationSec: 1000,
};

describe("vestProgressBps", () => {
  it("is 0 before cliff, 5000 at half duration, 10000 after end", () => {
    assert.equal(vestProgressBps(base, 50), 0n);
    assert.equal(vestProgressBps(base, 500), 5000n);
    assert.equal(vestProgressBps(base, 1000), 10000n);
  });
});
