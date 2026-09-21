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

export default function AddModal({ onClose }: { onClose: any }) {
  const {
    control,
    formState: { errors },
    handleSubmit,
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

  const loadMaterialsOptions = async () => {
    const response = await getMaterialsList();
    console.log("-materials-response", response);

    const materials = Array.isArray(response)
      ? response
      : (response?.data?.list ?? response?.list ?? response?.data ?? []);

    setMaterialsOptions(
      materials.map((material: any) => ({
        label: material.label ?? material.materialName ?? material.title,
        value: material.materialId ?? material.id,
      })),
    );
  };

  const onSubmit = (data: any) => {
    console.log("Form submitted with data:", data);
    // Handle form submission logic here
  };

  useEffect(() => {
    loadProductsAndServicesOptions();
    loadMaterialsOptions();
  }, []);

  return (
    <DialogUI
      title="افزودن محصولات و خدمات"
      open
      onClose={onClose}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
        <div>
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

        <div>
          <FormField
            control={control}
            name="materials"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                selectOption={materialsOptions ?? []}
                // disabled={isLoading}
                label="کالاها"
              />
            )}
          />
        </div>

        <div>
          <SubmitButtons onCancel={onClose} />
        </div>
      </form>
    </DialogUI>
  );
}
