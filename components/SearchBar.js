'use client'

import { Search, X } from 'lucide-react'

export default function SearchBar({ value, onChange, onClear }) {
  return (
    <div className="relative w-full">
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted w-5 h-5" />
      <input
        type="text"
        placeholder="Search for phones, clothes, food, shoes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-12 pr-12 py-4 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-background"
      />
      {value && (
        <button
          onClick={onClear}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted hover:text-primary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  )
}
