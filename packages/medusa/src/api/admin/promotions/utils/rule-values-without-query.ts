import { ruleValueStaticOptions } from "./rule-value-static-options"

type RawRuleValue = { value?: string | null }
type LabelledRuleValue = { value: string; label: string }

const MINUTES_PER_HOUR = 60
const HOURS_PER_DAY = 24

const formatMinutesAsTime = (raw: string): string => {
  const minutes = Number(raw)
  if (!Number.isFinite(minutes)) {
    return raw
  }
  const hours = Math.floor(minutes / MINUTES_PER_HOUR) % HOURS_PER_DAY
  const rest = minutes % MINUTES_PER_HOUR
  return `${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
}

const labelFor = (
  attribute: { id: string; field_type: string },
  raw: string
): string => {
  if (attribute.field_type === "time") {
    return formatMinutesAsTime(raw)
  }
  const staticOption = ruleValueStaticOptions[attribute.id]?.find(
    (option) => option.value === raw
  )
  return staticOption?.label ?? raw
}

/**
 * Shapes the values of a rule whose attribute has no `ruleQueryConfigurations`
 * entry (numbers, times, flags, free-text cities) for the admin rules endpoint.
 *
 * Without this, such rules were silently dropped from the promotion detail
 * page and the "Edit rules" form, even though the engine still enforced them.
 *
 * The dashboard reads `number` rules as a scalar (detail badge renders
 * `[rule.values]`, edit form parses it as an int), so those collapse to the
 * first value. Every other type keeps the `{ value, label }[]` list.
 */
export const shapeRuleValuesWithoutQuery = (
  attribute: { id: string; field_type: string },
  values: RawRuleValue[] | null | undefined
): string | LabelledRuleValue[] => {
  const rawValues = (values ?? [])
    .map((entry) => entry?.value)
    .filter((value): value is string => value != null)
    .map(String)

  if (attribute.field_type === "number") {
    return rawValues[0] ?? ""
  }

  return rawValues.map((value) => ({ value, label: labelFor(attribute, value) }))
}
