import { useState } from "react";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomersSelectList } from "@/shared/services";
import { cn } from "@/shared/lib";

import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
// import { ButtonUI } from "@/shared/ui/buttonUI";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { ICONS } from "@/shared/constants/icons";
import {
  EmployeeRoutes,
  EmployeeRoutesLabel,
} from "@/app/routes/privateRoutes/employee/types";
import { IGetCustomersSelectListResponse } from "@/shared/services/models/customersSelectList";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export const Searchbar = () => {
  const {
    handlers: { onNavigate },
  } = useTabCtx();

  const [name, setName] = useState<string | null>("");
  const [customers, setCustomers] =
    useState<IGetCustomersSelectListResponse | null>(null);
  const [showList, setShowList] = useState(false);

  const handleNavigate = (
    customer: IGetCustomersSelectListResponse["list"][number]
  ) => {
    setName("");
    setCustomers(null);
    setShowList(false);
    onNavigate({
      title: `${EmployeeRoutesLabel[EmployeeRoutes.CustomerDetails]} ${
        customer.name
      }`,
      path: `${EmployeeRoutes.Customers}/details/${customer.id}`,
    });
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (e: React.SubmitEvent<HTMLFormElement>, { signal }) => {
      e.preventDefault();

      if (!name) return;

      const { data } = await getCustomersSelectList(
        {
          Q: name,
          PageNumber: 1,
          PageSize: 5,
        },
        { signal }
      );

      return data;
    },
    (data) => {
      if (data && data.list.length === 1) {
        const customer = data.list[0];
        return handleNavigate(customer);
      }

      setCustomers(data);
      setShowList(true);
    }
  );

  return (
    <form
      onSubmit={onSubmit}
      className="relative hidden sm:flex items-center rounded-sm w-full max-w-xl"
    >
      <TextFieldUI
        fullWidth
        placeholder="جستجوی مشتری"
        value={name}
        onChange={(v) => {
          if (!v) {
            setCustomers(null);
          }

          setName(v);
        }}
        onFocus={() => {
          setShowList(true);
        }}
        onBlur={() => {
          setTimeout(() => setShowList(false), 150);
        }}
        InputProps={{
          className:
            "bg-primary-darker !border-none !text-white focous:!border-none",
        }}
      />

      {/* <ButtonUI
        type="submit"
        className="!py-2 !min-w-fit !h-full"
        color="inherit"
        endIcon={<ICONS.Search className="size-4.5" />}
      >
        جستجو
      </ButtonUI> */}

      <button
        type="submit"
        className="bg-primary-darker p-3 rounded-sm cursor-pointer text-white"
      >
        <ICONS.Search className="size-4.5" />
      </button>

      {showList ? (
        isPending ? (
          <div className="w-full min-h-44 border border-gray-300 rounded-sm absolute top-full right-1/2 translate-x-1/2 z-10 bg-gray-50 p-3 flex items-center justify-center gap-2">
            <ICONS.Loader className="size-5.5 animate-spin" />
            درحال دریافت لیست مشتری...
          </div>
        ) : (
          customers !== null && (
            <div
              className={cn(
                "w-full max-w-lg min-h-20 border border-gray-300 rounded-sm absolute top-full right-1/2 translate-x-1/2 z-10 bg-gray-50 p-3 flex items-center justify-center gap-2",
                customers.list.length > 0 && "items-start"
              )}
            >
              {customers.list.length > 0 ? (
                <div className="space-y-5 size-full">
                  {customers.list.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className="group flex items-center gap-2.5 cursor-pointer"
                      onClick={() => handleNavigate(c)}
                    >
                      <div className="size-10 rounded-full overflow-hidden">
                        <img
                          src={getImageSrc(c.picture ?? "")}
                          alt={c.name}
                          className="object-fill"
                        />
                      </div>
                      <PopoverCol
                        title={c.name}
                        className="group-hover:underline"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-center">
                  مشتری با مشخصات وارد شده یافت نشد.
                </p>
              )}
            </div>
          )
        )
      ) : null}
    </form>
  );
};
