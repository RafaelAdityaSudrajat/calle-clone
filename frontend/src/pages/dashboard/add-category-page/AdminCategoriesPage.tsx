import DashboardLayout from "@/app/layout/DashboardLayout";
import { CategoryEditModal } from "@/features/category/category-update";
import { useCategoryDialogStore } from "./model/category-dialog.store";

import { CategoryCreateSection } from "@/features/category/category-create/ui/CategoryCreateSection";
import { CategoryListSection } from "@/widgets/category/CategoryListSection";

const AdminCategoriesPage = () => {
  const dialog = useCategoryDialogStore((s) => s.dialog);
  const close = useCategoryDialogStore((s) => s.close);

  return (
    <div className="w-full px-4 py-4 mx-auto space-y-4 max-w-7xl sm:px-6 lg:px-8">
      <h1 className="mb-6 text-xl tracking-tight font-extralight text-dashboardTextPrimary">
        Add Category
      </h1>

      <CategoryCreateSection />
      <CategoryListSection />

      <CategoryEditModal
        category={dialog.type === "edit" ? dialog.category : null}
        onClose={close}
      />
    </div>
  );
};

export default AdminCategoriesPage;
