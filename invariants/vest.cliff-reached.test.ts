import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isBeforeCliff,
  isCliffReached,
  isFullyVested,
  type VestGrant,
} from "./vest.ts";

const grant: VestGrant = {
  beneficiary: "alice",
  total: 1000n,
  claimed: 0n,
  startTs: 1000,
  cliffSec: 100,
  durationSec: 1000,
};

describe("isCliffReached", () => {
  it("is false before cliff and true at cliff", () => {
    assert.equal(isBeforeCliff(grant, 1099), true);
    assert.equal(isCliffReached(grant, 1099), false);
    assert.equal(isCliffReached(grant, 1100), true);
    assert.equal(isBeforeCliff(grant, 1100), false);
    assert.equal(isFullyVested(grant, 2000), true);
    assert.equal(isCliffReached(grant, 2000), true);
  });
});
