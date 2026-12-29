"use client";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PRIORITY, STATUS, STATUS_ORDER, type TaskPriority, type TaskStatus } from "./meta";
import { Tag } from "./tag";

const statusItems = STATUS_ORDER.map((s) => ({ value: s, label: STATUS[s].label }));
const priorityItems = (["alta", "media", "baja"] as TaskPriority[]).map((p) => ({ value: p, label: PRIORITY[p].label }));

export function StatusSelect({
  value,
  onChange,
  size = "sm",
}: {
  value: TaskStatus;
  onChange: (v: TaskStatus) => void;
  size?: "sm" | "default";
}) {
  return (
    <Select items={statusItems} value={value} onValueChange={(v) => v && onChange(v as TaskStatus)}>
      <SelectTrigger size={size} className="border-transparent shadow-none hover:bg-accent" aria-label="Estado">
        <SelectValue>
          {(v: TaskStatus) => (
            <Tag className={STATUS[v].tag}>
              <span className={`size-1.5 rounded-full ${STATUS[v].dot}`} />
              {STATUS[v].label}
            </Tag>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {statusItems.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              <Tag className={STATUS[s.value].tag}>
                <span className={`size-1.5 rounded-full ${STATUS[s.value].dot}`} />
                {s.label}
              </Tag>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function PrioritySelect({
  value,
  onChange,
  size = "sm",
}: {
  value: TaskPriority;
  onChange: (v: TaskPriority) => void;
  size?: "sm" | "default";
}) {
  return (
    <Select items={priorityItems} value={value} onValueChange={(v) => v && onChange(v as TaskPriority)}>
      <SelectTrigger size={size} className="border-transparent shadow-none hover:bg-accent" aria-label="Prioridad">
        <SelectValue>{(v: TaskPriority) => <Tag className={PRIORITY[v].tag}>{PRIORITY[v].label}</Tag>}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {priorityItems.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              <Tag className={PRIORITY[p.value].tag}>{p.label}</Tag>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
