"use client";

import { useState } from "react";
import type { WorkData, Platform } from "@/types";

const PRESET_TAGS = [
  "NTR",
  "催眠",
  "触手",
  "巨乳",
  "ヤンデレ",
  "耳かき",
  "ASMR",
  "オナサポ",
  "バイノーラル",
  "シチュエーションボイス",
  "おねショタ",
  "陵辱",
  "孕ませ",
  "調教",
  "奴隷",
];

const PLATFORMS: Platform[] = ["DLsite", "FANZA", "BOOTH", "FANBOX"];

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function createEmptyWork(): WorkData {
  return {
    id: generateId(),
    title: "",
    platform: "DLsite",
    price: 0,
    salesCount: 0,
    tags: [],
  };
}

interface WorkFormProps {
  work: WorkData;
  index: number;
  onUpdate: (work: WorkData) => void;
  onRemove: () => void;
  canRemove: boolean;
}

function WorkFormItem({
  work,
  index,
  onUpdate,
  onRemove,
  canRemove,
}: WorkFormProps) {
  const [customTag, setCustomTag] = useState("");

  function togglePresetTag(tag: string) {
    const newTags = work.tags.includes(tag)
      ? work.tags.filter((t) => t !== tag)
      : [...work.tags, tag];
    onUpdate({ ...work, tags: newTags });
  }

  function addCustomTag() {
    const trimmed = customTag.trim();
    if (trimmed && !work.tags.includes(trimmed)) {
      onUpdate({ ...work, tags: [...work.tags, trimmed] });
    }
    setCustomTag("");
  }

  function removeTag(tag: string) {
    onUpdate({ ...work, tags: work.tags.filter((t) => t !== tag) });
  }

  const customTags = work.tags.filter((t) => !PRESET_TAGS.includes(t));

  return (
    <div className="border border-gray-200 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700">作品 {index + 1}</h3>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-sm text-red-500 hover:text-red-700"
          >
            削除
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-600 mb-1">
            作品タイトル
          </label>
          <input
            type="text"
            value={work.title}
            onChange={(e) => onUpdate({ ...work, title: e.target.value })}
            placeholder="例: 【ASMR】彼女の耳かき〜"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            プラットフォーム
          </label>
          <select
            value={work.platform}
            onChange={(e) =>
              onUpdate({ ...work, platform: e.target.value as Platform })
            }
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            販売価格（円）
          </label>
          <input
            type="number"
            value={work.price || ""}
            onChange={(e) =>
              onUpdate({ ...work, price: Number(e.target.value) })
            }
            placeholder="550"
            min="0"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            販売数（本）
          </label>
          <input
            type="number"
            value={work.salesCount || ""}
            onChange={(e) =>
              onUpdate({ ...work, salesCount: Number(e.target.value) })
            }
            placeholder="100"
            min="0"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-2">
          タグ
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {PRESET_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => togglePresetTag(tag)}
              className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                work.tags.includes(tag)
                  ? "bg-blue-500 text-white border-blue-500"
                  : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {customTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {customTags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 border border-green-300 flex items-center gap-1"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-green-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustomTag()}
            placeholder="カスタムタグを追加..."
            className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={addCustomTag}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-md transition-colors"
          >
            追加
          </button>
        </div>
      </div>
    </div>
  );
}

interface WorkFormListProps {
  works: WorkData[];
  onChange: (works: WorkData[]) => void;
}

export function WorkFormList({ works, onChange }: WorkFormListProps) {
  function updateWork(index: number, updated: WorkData) {
    const newWorks = works.map((w, i) => (i === index ? updated : w));
    onChange(newWorks);
  }

  function removeWork(index: number) {
    onChange(works.filter((_, i) => i !== index));
  }

  function addWork() {
    onChange([...works, createEmptyWork()]);
  }

  return (
    <div className="space-y-4">
      {works.map((work, index) => (
        <WorkFormItem
          key={work.id}
          work={work}
          index={index}
          onUpdate={(updated) => updateWork(index, updated)}
          onRemove={() => removeWork(index)}
          canRemove={works.length > 1}
        />
      ))}
      <button
        type="button"
        onClick={addWork}
        className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
      >
        + 作品を追加
      </button>
    </div>
  );
}

export { createEmptyWork };
