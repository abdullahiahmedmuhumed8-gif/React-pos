import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, RotateCcw } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import CategoryStamp from "../components/common/CategoryStamp";
import MenuItemAdminCard from "../components/menu/MenuItemAdminCard";
import CategoryFormModal from "../components/menu/CategoryFormModal";
import ItemFormModal from "../components/menu/ItemFormModal";
import ConfirmDialog from "../components/menu/ConfirmDialog";
import { useMenu } from "../context/MenuContext";

export default function Menu() {
  const {
    categories,
    items,
    addCategory,
    updateCategory,
    deleteCategory,
    addItem,
    updateItem,
    deleteItem,
    toggleAvailability,
    resetMenu,
  } = useMenu();

  const [activeCategory, setActiveCategory] = useState(categories[0]?.id ?? "");
  const [categoryModal, setCategoryModal] = useState(null); // null | "add" | category object
  const [itemModal, setItemModal] = useState(null); // null | "add" | item object
  const [pendingDelete, setPendingDelete] = useState(null); // { type, target }
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Keep the active tab valid if the current category is deleted, the
  // menu is restored to defaults, or a category is added while empty.
  useEffect(() => {
    if (categories.length === 0) {
      if (activeCategory !== "") setActiveCategory("");
      return;
    }
    if (!categories.some((c) => c.id === activeCategory)) {
      setActiveCategory(categories[0].id);
    }
  }, [categories, activeCategory]);

  const currentCategory = categories.find((c) => c.id === activeCategory) ?? categories[0];
  const categoryItems = items
    .filter((i) => i.categoryId === currentCategory?.id)
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleSaveCategory = (data) => {
    if (categoryModal && categoryModal !== "add") {
      updateCategory(categoryModal.id, data);
    } else {
      const id = addCategory(data);
      setActiveCategory(id);
    }
    setCategoryModal(null);
  };

  const handleSaveItem = (data) => {
    if (itemModal && itemModal !== "add") {
      updateItem(itemModal.id, data);
    } else {
      addItem(data);
    }
    setItemModal(null);
  };

  const confirmDeleteCategory = (category) => setPendingDelete({ type: "category", target: category });
  const confirmDeleteItem = (item) => setPendingDelete({ type: "item", target: item });

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.type === "category") {
      const remaining = categories.filter((c) => c.id !== pendingDelete.target.id);
      deleteCategory(pendingDelete.target.id);
      if (activeCategory === pendingDelete.target.id) {
        setActiveCategory(remaining[0]?.id ?? "");
      }
    } else {
      deleteItem(pendingDelete.target.id);
    }
    setPendingDelete(null);
  };

  const itemCountFor = (categoryId) => items.filter((i) => i.categoryId === categoryId).length;

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Menu" subtitle="Manage categories and items" />

        <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 overflow-y-auto">
          {/* Category tabs */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
            {categories.map((c) => (
              <div
                key={c.id}
                className={`shrink-0 flex items-center gap-1 rounded-lg border transition-colors ${
                  activeCategory === c.id
                    ? "bg-surface-raised border-turmeric/50"
                    : "border-surface-line"
                }`}
              >
                <button
                  onClick={() => setActiveCategory(c.id)}
                  className={`flex items-center gap-2 text-sm pl-3 pr-2 py-2 transition-colors ${
                    activeCategory === c.id
                      ? "text-cream font-medium"
                      : "text-cream-faint hover:text-cream"
                  }`}
                >
                  <CategoryStamp label={c.name} color={c.color} size="sm" />
                  {c.name}
                  <span className="text-xs text-cream-faint">({itemCountFor(c.id)})</span>
                </button>
                <button
                  onClick={() => setCategoryModal(c)}
                  title="Edit category"
                  className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-md text-cream-faint hover:text-turmeric-soft hover:bg-surface transition-colors"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => confirmDeleteCategory(c)}
                  title="Delete category"
                  className="w-8 h-8 mr-1 flex items-center justify-center rounded-md text-cream-faint hover:text-chili-soft hover:bg-surface transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            <button
              onClick={() => setCategoryModal("add")}
              className="shrink-0 flex items-center gap-2 text-sm px-3.5 py-2 rounded-lg border border-dashed border-surface-line text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
            >
              <Plus size={15} />
              Add category
            </button>
          </div>

          <div className="flex items-center justify-between mb-6">
            <p className="text-xs text-cream-faint">
              {categories.length} categories · {items.length} items total
            </p>
            <button
              onClick={() => setResetConfirmOpen(true)}
              className="flex items-center gap-1.5 text-xs text-cream-faint hover:text-cream transition-colors"
            >
              <RotateCcw size={13} />
              Restore default menu
            </button>
          </div>

          {/* Item grid for active category */}
          {currentCategory ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {categoryItems.map((item) => (
                <MenuItemAdminCard
                  key={item.id}
                  item={item}
                  onEdit={setItemModal}
                  onDelete={confirmDeleteItem}
                  onToggleAvailability={toggleAvailability}
                />
              ))}
              <button
                onClick={() => setItemModal("add")}
                className="min-h-[152px] rounded-xl border border-dashed border-surface-line flex flex-col items-center justify-center gap-2 text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
              >
                <Plus size={22} />
                <span className="text-sm">Add item</span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-surface-line p-12 text-center">
              <p className="text-sm text-cream-faint mb-4">
                No categories yet. Add one to start building your menu.
              </p>
              <button
                onClick={() => setCategoryModal("add")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-turmeric text-ink font-display font-semibold text-sm hover:bg-turmeric-soft transition-colors"
              >
                <Plus size={16} />
                Add category
              </button>
            </div>
          )}
        </main>
      </div>

      {categoryModal && (
        <CategoryFormModal
          initial={categoryModal === "add" ? null : categoryModal}
          onSave={handleSaveCategory}
          onClose={() => setCategoryModal(null)}
        />
      )}

      {itemModal && (
        <ItemFormModal
          initial={itemModal === "add" ? null : itemModal}
          categories={categories}
          defaultCategoryId={currentCategory?.id}
          onSave={handleSaveItem}
          onClose={() => setItemModal(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={pendingDelete.type === "category" ? "Delete category" : "Delete item"}
          message={
            pendingDelete.type === "category"
              ? `Delete "${pendingDelete.target.name}" and its ${itemCountFor(pendingDelete.target.id)} item(s)? This can't be undone.`
              : `Delete "${pendingDelete.target.name}" from the menu? This can't be undone.`
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {resetConfirmOpen && (
        <ConfirmDialog
          title="Restore default menu"
          message="This replaces all categories and items with the original HilibPOS menu. Your changes will be lost."
          confirmLabel="Restore"
          onConfirm={() => {
            resetMenu();
            setResetConfirmOpen(false);
          }}
          onCancel={() => setResetConfirmOpen(false)}
        />
      )}
    </div>
  );
}
