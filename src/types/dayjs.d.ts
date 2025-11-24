declare namespace plugin {
  interface Duration {
    /**
     * Formats the duration in a custom format.
     * @param options - The formatting options.
     * @returns The formatted duration string.
     */
    customFormat(options?: { includeSecond?: boolean }): string;
  }
}
