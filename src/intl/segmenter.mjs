// Owns the JavaScript natives for Segmenter over the platform Intl.Segmenter.
import {
    checkedLocaleTags,
    invalidValueFailure,
    platformOptions
} from "./options.mjs";

export function nativeCreateSegmenter(locales, options) {
    const tags = checkedLocaleTags(locales);
    try {
        return new Intl.Segmenter(tags, platformOptions(options));
    } catch (error) {
        throw invalidValueFailure(error, "Invalid segmenter options");
    }
}

export function nativeSegmenterSegment(segmenter, text) {
    const result = [];
    for (const part of segmenter.segment(text)) {
        result.push({
            segment: part.segment,
            index: part.index,
            isWordLike: typeof part.isWordLike === "boolean" ? part.isWordLike : null
        });
    }
    return result;
}

export function nativeSegmenterResolvedOptions(segmenter) {
    const resolved = segmenter.resolvedOptions();
    return {
        locale: resolved.locale,
        granularity: resolved.granularity
    };
}
