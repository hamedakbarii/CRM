/* eslint-disable react-hooks/set-state-in-effect */
import {
  Fragment,
  ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { throttle } from "lodash";
import {
  Autocomplete,
  AutocompleteClasses,
  BaseTextFieldProps,
  FilterOptionsState,
} from "@mui/material";

import { cn } from "@/shared/lib/utils/cn";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import useDebounce from "@/shared/hooks/useDebounce";

import { TextFieldUI } from "./textFieldUI";

import { IPagination, IReactFormHookProps } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";

export interface IAutoCompleteUIOptions<
  L extends string,
  V extends number | string | boolean,
  E extends number | string = never,
  P extends string | null = never,
> {
  label: L;
  value: V;
  extraData?: E;
  picture?: P;
  color?: string;
}

interface IApiResponse<TApi> {
  list: TApi[];
  pagination: IPagination;
}

type ILoadMoreParams = {
  searchedValue?: string;
  PageNumber?: number;
  PageSize?: number;
};

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

export interface ICustomAutoCompleteProps<TApi, TOption>
  extends BaseTextFieldProps, IReactFormHookProps {
  label?: string;
  textFieldRef?: React.Ref<any>;
  placeholder?: string;
  loading?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  classes?: Partial<AutocompleteClasses>;
  textFieldProps?: BaseTextFieldProps;
  selectOption: TOption[];
  value: TOption | null;
  error?: boolean;
  popupIcon?: ReactNode;
  noOptionsText?: string;
  onChange?: (value: TOption | null) => void;
  filterOptions?: (
    options: TOption[],
    state: FilterOptionsState<TOption>,
  ) => TOption[];
  onLoadMore?: (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => Promise<IApiResponse<TApi> | undefined>;
  pageSize?: number;
  onTextFieldKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  autoFocus?: boolean;
}

export const AutocompleteUI = <
  TApi,
  TOption extends IAutoCompleteUIOptions<
    string,
    string | number | boolean,
    string | number,
    string | null
  >,
>(
  props: ICustomAutoCompleteProps<TApi, TOption>,
) => {
  const {
    textFieldRef,
    label,
    placeholder,
    loading,
    selectOption,
    value,
    fullWidth,
    className,
    classes,
    textFieldProps,
    disabled,
    error,
    validation,
    name,
    popupIcon,
    required,
    noOptionsText = "انتخابی وجود ندارد",
    pageSize = 10,
    autoFocus,
    register,
    onChange,
    filterOptions,
    onLoadMore,
    onTextFieldKeyDown,
  } = props;

  const [inputValue, setInputValue] = useState(value ? value.label : "");
  const [searchQuery, setSearchQuery] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const lastScrollTop = useRef(0);
  const throttledScrollRef = useRef<
    (((node: HTMLUListElement | null) => void) & { cancel?: () => void }) | null
  >(null);

  const { onSubmit: fetchPage, isPending: isFetchingMore } = useAbortableCall<
    ILoadMoreParams,
    IApiResponse<TApi> | undefined
  >(
    async (params, { signal }) => {
      return onLoadMore?.(params, signal);
    },
    (res) => {
      if (res) {
        setTotalPages(res.pagination.totalPages);
      }
    },
    (err) => console.error("Load more error:", err),
  );

  const handleScroll = useEffectEvent(
    (listboxNode: HTMLUListElement | null) => {
      if (!listboxNode) return;

      const { scrollTop, clientHeight, scrollHeight } = listboxNode;

      const isScrollingDown = scrollTop > lastScrollTop.current;
      lastScrollTop.current = scrollTop;

      if (!isScrollingDown) return;

      if (isFetchingMore || (totalPages !== null && pageNumber >= totalPages))
        return;

      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;

      if (isNearBottom) {
        const nextPage = pageNumber + 1;
        setPageNumber(nextPage);

        fetchPage({
          searchedValue: searchQuery || undefined,
          PageNumber: nextPage,
          PageSize: pageSize,
        });
      }
    },
  );

  const filter = (
    options: TOption[],
    state: FilterOptionsState<TOption>,
  ): TOption[] => {
    // فیلتر محلی فقط وقتی اعمال شود که کاربر واقعاً در حال تایپ است.
    // وقتی اینپوت فقط مقدار انتخاب‌شده را نمایش می‌دهد (بعد از انتخاب،
    // sync شدن value یا باز/بسته شدن مودال)، باید همه گزینه‌ها دیده شوند.
    if (!searchQuery.trim() || state.inputValue === value?.label) {
      return options;
    }

    return options.filter((x) =>
      x.label?.toLowerCase().includes(state.inputValue?.toLowerCase()),
    );
  };

  const debouncedValue = useDebounce(searchQuery, 700);
  const syncInputValue = useEffectEvent((val: string) => {
    setInputValue(val);
  });
  const resetPageNumber = useEffectEvent(() => {
    setPageNumber(1);
  });

  useEffect(() => {
    resetPageNumber();
    fetchPage({
      searchedValue: debouncedValue || undefined,
      PageNumber: 1,
      PageSize: pageSize,
    });
  }, [debouncedValue]);

  useEffect(() => {
    fetchPage({
      PageNumber: 1,
      PageSize: pageSize,
    });
  }, []);

  useEffect(() => {
    syncInputValue(value?.label ?? "");
  }, [value]);

  useEffect(() => {
    throttledScrollRef.current = throttle(
      (node: HTMLUListElement | null) => handleScroll(node),
      300,
    );

    return () => {
      throttledScrollRef.current?.cancel?.();
    };
  }, []);

  const isLoading = pageNumber === 1 ? isFetchingMore : loading;
  const memoizedOptions = useMemo(() => selectOption, [selectOption]);

  return (
    <Autocomplete
      disabled={disabled}
      className={className}
      classes={classes}
      loading={isLoading}
      loadingText={<ICONS.Loader className="w-8 h-8 animate-spin mx-auto" />}
      fullWidth={fullWidth}
      popupIcon={popupIcon}
      size="small"
      value={value}
      filterOptions={filterOptions || filter}
      onChange={(_, newValue: TOption | null) => {
        onChange?.(newValue);
        setInputValue(newValue?.label ?? "");
        // بعد از انتخاب گزینه، جستجوی سروری پاک شود تا دفعه بعد لیست کامل
        // گزینه‌ها نمایش داده شود.
        if (searchQuery !== "") {
          setSearchQuery("");
          setPageNumber(1);
        }
      }}
      inputValue={inputValue}
      onInputChange={(_, newInputValue, reason) => {
        if (reason === "input") {
          setInputValue(newInputValue);
          setSearchQuery(newInputValue);
        }
        if (reason === "reset") {
          setInputValue(newInputValue);
        }
        if (reason === "clear") {
          setInputValue("");
          setSearchQuery("");
          setPageNumber(1);

          fetchPage({
            PageNumber: 1,
            PageSize: pageSize,
          });
        }
      }}
      options={memoizedOptions}
      getOptionLabel={(option) => option?.label ?? ""}
      isOptionEqualToValue={(option, val) => option.value === val.value}
      noOptionsText={noOptionsText}
      slotProps={{
        listbox: {
          style: {
            maxHeight: 300,
            overflow: "auto",
          },
          onScroll: (event: React.UIEvent<HTMLUListElement>) => {
            throttledScrollRef.current?.(event.currentTarget);
          },
        },
      }}
      renderOption={(props, option, { index }) => {
        const { key, ...rest } = props;

        const isLastOption = index === selectOption.length - 1;

        return (
          <Fragment key={`frag-${option.value}-${index}`}>
            <li
              key={key}
              {...rest}
              className={cn(
                "text-[14px]",
                props.className,
                option.picture && "flex items-center gap-3",
              )}
            >
              {option.picture && (
                <div className="relative size-10 rounded-full overflow-hidden">
                  <img
                    src={BASE_URL + option.picture}
                    alt={option.label}
                    className="object-fill"
                  />
                </div>
              )}
              {option.label}
            </li>

            {isLastOption && isFetchingMore && (
              <li key={`loader-${index}`} className="flex justify-center py-2">
                <ICONS.Loader className="size-7 text-gray-500 animate-spin" />
              </li>
            )}
          </Fragment>
        );
      }}
      renderInput={(params) => (
        <TextFieldUI
          {...params}
          {...textFieldProps}
          name={name}
          label={label}
          error={error}
          required={required}
          register={register}
          validation={validation}
          inputRef={textFieldRef}
          onKeyDown={onTextFieldKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          style={{ fontSize: "14px" }}
          className="text-[14px]!"
        />
      )}
    />
  );
};
