'use client'

export default function CategoryFilter({ categories, selectedCategory, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => onSelect('')}
        className={`px-4 py-3 border-2 text-sm font-medium whitespace-nowrap transition-colors min-h-[44px] ${
          !selectedCategory
            ? 'bg-accent border-accent text-white'
            : 'border-category text-category hover:border-accent hover:text-accent bg-white'
        }`}
      >
        All
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelect(category.id)}
          className={`px-4 py-3 border-2 text-sm font-medium whitespace-nowrap transition-colors min-h-[44px] ${
            selectedCategory === category.id
              ? 'bg-accent border-accent text-white'
              : 'border-category text-category hover:border-accent hover:text-accent bg-white'
          }`}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}
