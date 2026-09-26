/* eslint-disable react-hooks/set-state-in-effect */
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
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
    watch,
  } = useForm();

  const [productsAndServicesOptions, setProductsAndServicesOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [materialsOptions, setMaterialsOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadProductsAndServicesOptions = async () => {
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
  };

  const loadMaterialsOptions = async (categoryId?: number) => {
    const response = categoryId
      ? await getMaterialsList(categoryId)
      : await getMaterialsList();
    console.log("-materials-response", response);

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
  };

  const selectedCategory = watch("categories");

  const onSubmit = (data: any) => {
    const selectedMaterials = Array.isArray(data.materials)
      ? data.materials
      : data.materials
        ? [data.materials]
        : [];

    if (!data.materials) {
      toast.error("لطفا کالا را انتخاب کنید! ");
      return;
    }

    onAdd(
      selectedMaterials.map((material: any) => ({
        ...material,
        // id: `${material.materialId ?? material.value ?? material.id}`,
        materialName:
          material.materialName ?? material.label ?? material.title ?? "-",
        quantity: 1,
        discount: 0,
        taxEnabled: false,
      })),
    );
    onClose();
  };

  useEffect(() => {
    loadProductsAndServicesOptions();
  }, []);

  useEffect(() => {
    const categoryId = selectedCategory?.value ?? selectedCategory;

    if (!categoryId) {
      // setMaterialsOptions([]);
      loadMaterialsOptions();
    } else {
      loadMaterialsOptions(categoryId);
    }

    setValue("materials", null);
  }, [selectedCategory]);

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
                // disabled={isLoading}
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
                required
                label="کالاها"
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
