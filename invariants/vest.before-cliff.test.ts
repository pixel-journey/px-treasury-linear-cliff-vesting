import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isBeforeCliff,
  isClaimable,
  secondsUntilCliff,
  vestedAmount,
} from "./vest.ts";

describe("isBeforeCliff", () => {
  it("is true before cliff and false at cliff", () => {
    const g = {
      beneficiary: "alice",
      total: 1000n,
      claimed: 0n,
      startTs: 1000,
      cliffSec: 100,
      durationSec: 1000,
    };
    assert.equal(secondsUntilCliff(g, 1050), 50);
    assert.equal(isBeforeCliff(g, 1050), true);
    assert.equal(vestedAmount(g, 1050), 0n);
    assert.equal(isClaimable(g, 1050), false);
    assert.equal(isBeforeCliff(g, 1100), false);
  });
});
