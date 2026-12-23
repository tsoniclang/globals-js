// Owns the math cases for min and max at their limits.
import { Math } from "../../../src/math";
import { console } from "../../../src/console";

export function main(): void {
    const nan = Math.sqrt(-1.0);
    const inf = 1.0 / 0.0;
    const negInf = -1.0 / 0.0;
    const minLeftNaN = Math.min(1.0, nan);
    const minRightNaN = Math.min(nan, 1.0);
    const maxLeftNaN = Math.max(1.0, nan);
    const maxRightNaN = Math.max(nan, 1.0);
    const minAB = Math.min(0.0, -0.0);
    const minBA = Math.min(-0.0, 0.0);
    const maxAB = Math.max(0.0, -0.0);
    const maxBA = Math.max(-0.0, 0.0);
    console.log(`min(1, NaN) is NaN: ${minLeftNaN !== minLeftNaN}`);
    console.log(`min(NaN, 1) is NaN: ${minRightNaN !== minRightNaN}`);
    console.log(`max(1, NaN) is NaN: ${maxLeftNaN !== maxLeftNaN}`);
    console.log(`max(NaN, 1) is NaN: ${maxRightNaN !== maxRightNaN}`);
    console.log(`min(0, -0) is negative zero: ${minAB === 0.0 && 1.0 / minAB < 0.0}`);
    console.log(`min(-0, 0) is negative zero: ${minBA === 0.0 && 1.0 / minBA < 0.0}`);
    console.log(`max(0, -0) is positive zero: ${maxAB === 0.0 && 1.0 / maxAB > 0.0}`);
    console.log(`max(-0, 0) is positive zero: ${maxBA === 0.0 && 1.0 / maxBA > 0.0}`);
    console.log(`min(-inf, 5) is -inf: ${Math.min(negInf, 5.0) === negInf}`);
    console.log(`max(inf, 5) is inf: ${Math.max(inf, 5.0) === inf}`);
    console.log(`min(inf, 5) is 5: ${Math.min(inf, 5.0) === 5.0}`);
    console.log(`max(-inf, 5) is 5: ${Math.max(negInf, 5.0) === 5.0}`);
    console.log(`min(1e308, -1e308) is -1e308: ${Math.min(1e308, -1e308) === -1e308}`);
    console.log(`max(1e308, -1e308) is 1e308: ${Math.max(1e308, -1e308) === 1e308}`);
    console.log(`min(1e308, 1e307) is 1e307: ${Math.min(1e308, 1e307) === 1e307}`);
}
