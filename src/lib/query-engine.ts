import type { QueryCondition, QueryGroup, QueryOperator, QueryFieldType } from "@/types"

export const OPERATOR_LABELS: Record<QueryOperator, string> = {
  equals: "is",
  not_equals: "is not",
  contains: "contains",
  not_contains: "does not contain",
  greater_than: "is greater than",
  less_than: "is less than",
  is_empty: "is empty",
  is_not_empty: "is not empty",
}

/** Which operators make sense for a given field type. */
export const OPERATORS_BY_TYPE: Record<QueryFieldType, QueryOperator[]> = {
  text: ["contains", "not_contains", "equals", "not_equals", "is_empty", "is_not_empty"],
  number: ["equals", "not_equals", "greater_than", "less_than", "is_empty", "is_not_empty"],
  date: ["equals", "greater_than", "less_than", "is_empty", "is_not_empty"],
  select: ["equals", "not_equals", "is_empty", "is_not_empty"],
}

function getFieldValue<T>(record: T, fieldKey: string): unknown {
  return (record as Record<string, unknown>)[fieldKey]
}

function evaluateCondition<T>(record: T, condition: QueryCondition): boolean {
  const rawValue = getFieldValue(record, condition.field)

  if (condition.operator === "is_empty") {
    return rawValue === undefined || rawValue === null || rawValue === ""
  }
  if (condition.operator === "is_not_empty") {
    return !(rawValue === undefined || rawValue === null || rawValue === "")
  }

  if (typeof rawValue === "number") {
    const target = parseFloat(condition.value)
    if (Number.isNaN(target)) return false
    switch (condition.operator) {
      case "equals":
        return rawValue === target
      case "not_equals":
        return rawValue !== target
      case "greater_than":
        return rawValue > target
      case "less_than":
        return rawValue < target
      case "contains":
        return String(rawValue).includes(condition.value)
      case "not_contains":
        return !String(rawValue).includes(condition.value)
      default:
        return false
    }
  }

  const strValue = String(rawValue ?? "").toLowerCase()
  const target = condition.value.toLowerCase()

  switch (condition.operator) {
    case "equals":
      return strValue === target
    case "not_equals":
      return strValue !== target
    case "contains":
      return strValue.includes(target)
    case "not_contains":
      return !strValue.includes(target)
    case "greater_than":
      return strValue > target
    case "less_than":
      return strValue < target
    default:
      return false
  }
}

/** Evaluates a single query group (all conditions joined by AND or OR) against a record. */
export function evaluateGroup<T>(record: T, group: QueryGroup): boolean {
  if (group.conditions.length === 0) return true
  const results = group.conditions.map((c) => evaluateCondition(record, c))
  return group.logic === "and" ? results.every(Boolean) : results.some(Boolean)
}

/** Filters a list of records against a query group. Empty group = no filtering. */
export function filterByQuery<T>(records: T[], group: QueryGroup): T[] {
  if (group.conditions.length === 0) return records
  return records.filter((r) => evaluateGroup(r, group))
}

export function emptyQueryGroup(): QueryGroup {
  return {
    id: `GROUP-${Date.now()}`,
    logic: "and",
    conditions: [],
  }
}
