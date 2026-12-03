import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { secondsUntilCliff, vestProgressBps } from "./vest.ts";

const grant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 1000,
  cliffSec: 100,
  durationSec: 200,
};

describe("secondsUntilCliff", () => {
  it("is 40 at t+60 of a 100s cliff, 0 at and after cliff", () => {
    assert.equal(secondsUntilCliff(grant, 1060), 40);
    assert.equal(secondsUntilCliff(grant, 1100), 0);
    assert.equal(secondsUntilCliff(grant, 1200), 0);
    assert.equal(vestProgressBps(grant, 1100), 5000n);
  });
});
