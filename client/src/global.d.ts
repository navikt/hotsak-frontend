type ID = string | number
type Maybe<T> = T | undefined
type Nullable<T> = T | null

// Java Time types (serialized by Jackson as ISO-8601 strings)

/** java.time.Instant, e.g. `2026-12-12T11:14:00Z` */
type Instant = string

/** java.time.LocalDate, e.g. `2026-12-12` */
type LocalDate = string

/** java.time.LocalDateTime, e.g. `2026-12-12T12:14:00` (no time zone) */
type LocalDateTime = string

/** java.time.OffsetDateTime, e.g. `2026-12-12T12:14:00+01:00` */
type OffsetDateTime = string

/** java.time.ZonedDateTime, e.g. `2026-12-12T12:14:00+01:00[Europe/Oslo]` */
type ZonedDateTime = string

type Enum<T extends object> = T[keyof T]

declare module '@navikt/ds-css'
