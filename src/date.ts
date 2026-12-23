// The Date class with UTC calendar parts and ISO 8601 text.

import { daysFrom, Moment, momentOf, millisecondsOf, weekday } from "./date/calendar";
import { parse, write } from "./date/iso";

declare function nativeNow(): int64;

const MIN_TIME: int64 = -8_640_000_000_000_000;
const MAX_TIME: int64 = 8_640_000_000_000_000;

function parseText(text: string): int64 | null {
    return parse(text);
}

function writeText(milliseconds: int64): string {
    return write(milliseconds);
}

export class Date {
    private milliseconds: int64;

    constructor(milliseconds: int64) {
        if (milliseconds < MIN_TIME || milliseconds > MAX_TIME) {
            throw new Error("Date is outside the supported range");
        }
        this.milliseconds = milliseconds;
    }

    static now(): int64 {
        return nativeNow();
    }

    static parse(text: string): int64 | null {
        return parseText(text);
    }

    static UTC(
        year: int32,
        month: int32,
        day: int32,
        hours: int32,
        minutes: int32,
        seconds: int32,
        milliseconds: int32
    ): int64 | null {
        if (month < 0 || month > 11) return null;
        const moment = new Moment(year, month + 1, day, hours, minutes, seconds, milliseconds);
        return millisecondsOf(moment);
    }

    getTime(): int64 {
        return this.milliseconds;
    }

    getUTCFullYear(): int32 {
        return momentOf(this.milliseconds).year;
    }

    getUTCMonth(): int32 {
        return momentOf(this.milliseconds).month - 1;
    }

    getUTCDate(): int32 {
        return momentOf(this.milliseconds).day;
    }

    getUTCDay(): int32 {
        const moment = momentOf(this.milliseconds);
        return weekday(daysFrom(moment.year, moment.month, moment.day));
    }

    getUTCHours(): int32 {
        return momentOf(this.milliseconds).hours;
    }

    getUTCMinutes(): int32 {
        return momentOf(this.milliseconds).minutes;
    }

    getUTCSeconds(): int32 {
        return momentOf(this.milliseconds).seconds;
    }

    getUTCMilliseconds(): int32 {
        return momentOf(this.milliseconds).milliseconds;
    }

    toISOString(): string {
        return writeText(this.milliseconds);
    }
}
