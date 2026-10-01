/* eslint-disable react-hooks/set-state-in-effect */
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { getCategoriesList, getMaterialsList } from "../../services";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import toast from "react-hot-toast";

export default function AddModal({
  onClose,
  onSubmit: onAdd,
}: {
  onClose: () => void;
  onSubmit: (items: any[]) => void;
}) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    setValue,
  } = useForm();

  const [productsAndServicesOptions, setProductsAndServicesOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [materialsOptions, setMaterialsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(false);

  const materialsRequestId = useRef(0);
  const categoriesLoadedRef = useRef(false);

  const selectedCategory = useWatch({ control, name: "categories" });

  const loadProductsAndServicesOptions = useCallback(async () => {
    if (categoriesLoadedRef.current) return;
    categoriesLoadedRef.current = true;

    setIsLoadingCategories(true);
    try {
      const response = await getCategoriesList();
      const categories = Array.isArray(response)
        ? response
        : (response?.data?.list ?? response?.list ?? response?.data ?? []);

      setProductsAndServicesOptions(
        categories.map((category: any) => ({
          label: category.label ?? category.name ?? category.title,
          value: category.value ?? category.id,
        })),
      );
    } catch (error) {
      console.error("Error loading categories:", error);
      toast.error("خطا در بارگذاری دسته‌بندی‌ها");
      categoriesLoadedRef.current = false;
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);

  const loadMaterialsOptions = useCallback(async (categoryId?: number) => {
    const requestId = ++materialsRequestId.current;
    setIsLoadingMaterials(true);

    try {
      const response = categoryId
        ? await getMaterialsList(categoryId)
        : await getMaterialsList();

      if (requestId !== materialsRequestId.current) return;

      const materials = Array.isArray(response)
        ? response
        : (response?.data?.list ?? response?.list ?? response?.data ?? []);

      setMaterialsOptions(
        materials.map((material: any) => ({
          ...material,
          label: material.label ?? material.materialName ?? material.title,
          value: material.materialId ?? material.id,
        })),
      );
    } catch (error) {
      console.error("Error loading materials:", error);
      if (requestId === materialsRequestId.current) {
        toast.error("خطا در بارگذاری کالاها");
        setMaterialsOptions([]);
      }
    } finally {
      if (requestId === materialsRequestId.current) {
        setIsLoadingMaterials(false);
      }
    }
  }, []);

  useEffect(() => {
    loadProductsAndServicesOptions();
  }, [loadProductsAndServicesOptions]);

  useEffect(() => {
    if (isLoadingCategories) return;

    const categoryId = selectedCategory?.value ?? selectedCategory;

    if (!categoryId) {
      loadMaterialsOptions();
    } else {
      loadMaterialsOptions(categoryId);
    }

    setValue("materials", null);
  }, [selectedCategory, isLoadingCategories]);

  const onSubmit = (data: any) => {
    const selectedMaterials = Array.isArray(data.materials)
      ? data.materials
      : data.materials
        ? [data.materials]
        : [];

    console.log("selectedMaterials", selectedMaterials);

    if (!data.materials || selectedMaterials.length === 0) {
      toast.error("لطفا کالا را انتخاب کنید! ");
      return;
    }

    onAdd(
      selectedMaterials.map((material: any) => ({
        ...material,
        materialName:
          material.materialName ?? material.label ?? material.title ?? "-",
        quantity: 1,
        discount: 0,
        taxEnabled: false,
      })),
    );
    onClose();
  };

  return (
    <DialogUI
      title="افزودن محصولات و خدمات"
      open
      onClose={onClose}
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-3 gap-2 py-2"
      >
        <div className="col-span-1">
          <FormField
            control={control}
            name="categories"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={productsAndServicesOptions ?? []}
                disabled={isLoadingCategories}
                label="دسته بندی ها"
              />
            )}
          />
        </div>

        {/* materials */}
        <div className="col-span-2">
          <FormField
            control={control}
            name="materials"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={materialsOptions ?? []}
                disabled={isLoadingMaterials}
                required
                label="کالاها و خدمات"
              />
            )}
          />
        </div>

        <div className="col-span-3 flex justify-end gap-2 pt-4">
          <SubmitButtons onCancel={onClose} />
        </div>
      </form>
    </DialogUI>
  );
}
