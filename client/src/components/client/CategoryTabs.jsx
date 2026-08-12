import "./CategoryTabs.css";

export default function CategoryTabs({ categories, activeId, onSelect }) {
  return (
    <div className="category-tabs">
      <button
        className={`category-tabs__tab ${activeId === null ? "is-active" : ""}`}
        onClick={() => onSelect(null)}
      >
        Todas
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          className={`category-tabs__tab ${activeId === category.id ? "is-active" : ""}`}
          onClick={() => onSelect(category.id)}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
