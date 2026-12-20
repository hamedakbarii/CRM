/* eslint-disable react-hooks/set-state-in-effect */
import { throttle } from "lodash";
import {
  Fragment,
  ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Autocomplete,
  AutocompleteClasses,
  BaseTextFieldProps,
  Checkbox,
  Chip,
  FilterOptionsState,
  Box,
} from "@mui/material";

import { useAbortableCall } from "../hooks/useAbortableCall";

import { TextFieldUI } from "./textFieldUI";

import { IPagination, IReactFormHookProps } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";
import useDebounce from "../hooks/useDebounce";
import { IAutoCompleteUIOptions } from "./autoCompleteUI";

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

// آرایه ثابت برای جلوگیری از ساخت مرجع جدید در هر رندر
const EMPTY_SELECTED: never[] = [];

export interface IAutoCompleteMultipleProps<TApi, TOption>
  extends BaseTextFieldProps, IReactFormHookProps {
  label?: string;
  textFieldRef?: React.Ref<any> | undefined;
  loading?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  classes?: Partial<AutocompleteClasses>;
  textFieldProps?: BaseTextFieldProps;
  selectOption: TOption[];
  value?: TOption[];
  error?: boolean;
  popupIcon?: ReactNode;
  required?: boolean;
  noOptionsText?: string;
  limitTags?: number;
  disableCloseOnSelect?: boolean;
  pageSize?: number;
  fontSize?: string;
  onChange: (value: TOption[]) => void;
  filterOptions?:
    | ((options: TOption[], state: FilterOptionsState<TOption>) => TOption[])
    | undefined;
  onLoadMore?: (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => Promise<IApiResponse<TApi> | undefined>;
  onTextFieldKeyDown?: React.KeyboardEventHandler<HTMLDivElement> | undefined;
  maxTagsToShow?: number;
  maxTagLength?: number;
}

const AutocompleteMultipleUI = <
  TApi,
  TOption extends IAutoCompleteUIOptions<
    string,
    string | number | boolean,
    string | number,
    string | null
  >,
>(
  props: IAutoCompleteMultipleProps<TApi, TOption>,
) => {
  const {
    textFieldRef,
    label,
    loading,
    selectOption,
    value = EMPTY_SELECTED,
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
    limitTags = 1,
    disableCloseOnSelect = true,
    pageSize = 10,
    register,
    onChange,
    filterOptions,
    onTextFieldKeyDown,
    onLoadMore,
    maxTagsToShow = 1,
    fontSize = "16px",
    maxTagLength = 25,
  } = props;

  const [inputValue, setInputValue] = useState("");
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
          searchedValue: inputValue || undefined,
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
    const query = state.inputValue?.toLowerCase() ?? "";
    const selectedValues = new Set(value.map((item) => item.value));

    // گزینه‌های انتخاب‌شده همیشه باید در لیست دیده شوند، حتی اگر
    // با عبارت جستجو مطابقت نداشته باشند.
    return options.filter(
      (x) =>
        selectedValues.has(x.value) ||
        x.label?.toLowerCase().includes(query),
    );
  };

  const debouncedValue = useDebounce(searchQuery, 700);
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
    throttledScrollRef.current = throttle(
      (node: HTMLUListElement | null) => handleScroll(node),
      300,
    );

    return () => {
      throttledScrollRef.current?.cancel?.();
    };
  }, []);

  const isLoading = pageNumber === 1 ? isFetchingMore : loading;

  // گزینه‌های انتخاب‌شده‌ای که در نتایج سرور (صفحه جاری/جستجو) وجود ندارند
  // باید به لیست اضافه شوند تا با تیک انتخاب‌شده نمایش داده شوند.
  const memoizedOptions = useMemo(() => {
    const list = selectOption ?? [];
    const selectedValues = new Set(value.map((item) => item.value));
    const missingSelected = value.filter(
      (item) => !list.some((option) => option.value === item.value),
    );

    if (!missingSelected.length) return list;

    return [
      ...missingSelected,
      ...list.filter((option) => !selectedValues.has(option.value)),
    ];
  }, [selectOption, value]);

  // const handleDeleteTag = (optionToDelete: TOption) => {
  //   onChange(value.filter((v) => v.value !== optionToDelete.value));
  // };

  return (
    <Autocomplete
      multiple
      disableCloseOnSelect={disableCloseOnSelect}
      limitTags={limitTags}
      disabled={disabled}
      className={className}
      classes={classes}
      loading={isLoading}
      fullWidth={fullWidth}
      popupIcon={popupIcon}
      size="small"
      value={value}
      filterOptions={filterOptions || filter}
      onChange={(_, newValue) => {
        console.log("onChange called:", newValue); // دیباگ
        onChange(newValue);
      }}
      inputValue={inputValue}
      onInputChange={(_, newInputValue, reason) => {
        if (reason === "input") {
          setInputValue(newInputValue);
          setSearchQuery(newInputValue);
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
      isOptionEqualToValue={(option, value) =>
        String(option.value) === String(value.value)
      }
      getOptionLabel={(option) => option?.label ?? ""}
      noOptionsText={noOptionsText}
      renderTags={(tagValue, getTagProps) => {
        const visibleTags = tagValue.slice(0, maxTagsToShow);
        const remainingCount = tagValue.length - visibleTags.length;

        const truncateText = (text: string, maxLength: number) => {
          if (!text) return "";
          return text.length > maxLength
            ? `${text.substring(0, maxLength)}...`
            : text;
        };

        return (
          <Box
            sx={{
              display: "flex",
              flexWrap: "nowrap",
              overflow: "hidden",
              maxWidth: "100%",
              minWidth: 0,
              gap: 0.5,
            }}
          >
            {visibleTags.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index });
              const isLastVisible = index === visibleTags.length - 1;
              return (
                <Chip
                  key={key}
                  label={
                    <span className="flex w-full min-w-0 max-w-full items-center gap-1">
                      <span className="min-w-0 truncate">
                        {truncateText(option.label, maxTagLength)}
                      </span>
                      {isLastVisible && remainingCount > 0 && (
                        <span
                          className="shrink-0 font-semibold"
                          style={{ marginLeft: 4, marginRight: 4 }}
                        >
                          +{remainingCount}
                        </span>
                      )}
                    </span>
                  }
                  size="small"
                  sx={{
                    maxWidth: "100%",
                    minWidth: 0,
                    gap: "4px",
                    "& .MuiChip-label": {
                      display: "flex",
                      alignItems: "center",
                      minWidth: 0,
                      overflow: "hidden",
                    },
                  }}
                  // onDelete={() => handleDeleteTag(option)}
                  {...tagProps}
                />
              );
            })}
          </Box>
        );
      }}
      slotProps={{
        listbox: {
          style: {
            maxHeight: 300,
            overflow: "auto",
          },
          sx: {
            "& .MuiAutocomplete-option": {
              "& span": {
                fontSize: fontSize ? fontSize : "12px important",
                // color: 'red !important'
              },
            },
          },
          onScroll: (event: React.UIEvent<HTMLUListElement>) => {
            throttledScrollRef.current?.(event.currentTarget);
          },
        },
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
          sx={{
            "& .MuiAutocomplete-inputRoot": {
              flexWrap: "nowrap",
              alignItems: "center",
            },
          }}
        />
      )}
      renderOption={(props, option, { selected, index }) => {
        const { key, ...rest } = props;

        const isLastOption = index === memoizedOptions.length - 1;

        return (
          <Fragment key={`frag-${option.value}-${index}`}>
            <li key={key} {...rest}>
              <Checkbox
                icon={<ICONS.Square className="size-5 ml-3" />}
                checkedIcon={<ICONS.SquareCheck className="size-5 ml-3" />}
                style={{ marginRight: 8 }}
                checked={selected}
                className="!m-0 !p-0"
              />

              {option.picture && (
                <div className="relative size-10 rounded-full overflow-hidden ml-3">
                  <img
                    src={BASE_URL + option.picture}
                    alt={option.label}
                    className="object-fill"
                  />
                </div>
              )}

              {option.color && (
                <span
                  aria-hidden="true"
                  className="ml-2 size-3.5 shrink-0 rounded-full border border-black/10"
                  style={{ backgroundColor: option.color }}
                />
              )}

              <span>{option.label}</span>
            </li>
            {isLastOption && isFetchingMore && (
              <li key={`loader-${index}`} className="flex justify-center py-2">
                <ICONS.Loader className="size-7 text-gray-500 animate-spin" />
              </li>
            )}
          </Fragment>
        );
      }}
    />
  );
};

export { AutocompleteMultipleUI };
