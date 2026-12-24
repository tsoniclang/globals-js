// Converts an instant and its platform offset into local calendar parts.

import { Moment, momentOf } from "./calendar";

export function localMoment(milliseconds: int64, offsetMinutes: int32): Moment {
    return momentOf(milliseconds - int64(offsetMinutes) * 60_000);
}
