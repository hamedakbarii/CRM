// TODO: Complete the refactor later
// import { MenuItem, Select, SelectProps, StandardSelectProps } from "@mui/material";

// interface ICustomSelectOptions<
//   L extends string,
//   V extends number | string | boolean,
//   E extends number | string = never,
//   P extends string | null = never,
//   C extends string| null = never
// > {
//   label: L;
//   value: V;
//   extraData?: E;
//   picture?: P;
//   color?:C
// }

// interface SelectUIProps extends StandardSelectProps {
//     selectOptions:ICustomSelectOptions
// }

// const SelectUI = () => {
//   return (
//     <Select
//       {...field}
//       fullWidth
//       className="!text-center"
//       sx={{
//         ".MuiOutlinedInput-notchedOutline": { padding: 0 },
//       }}
//     >
//       {selectOptions.map((o) => (
//         <MenuItem key={o.label} value={o.value}>
//           <div className="flex items-center gap-2">
//             <span
//               className="inline-block size-3.5 rounded-full"
//               style={{
//                 backgroundColor: o.color.startsWith("#")
//                   ? o.color
//                   : `#${o.color}`,
//               }}
//             />
//             <p>{o.label}</p>
//           </div>
//         </MenuItem>
//       ))}
//     </Select>
//   );
// };

// export default SelectUI;
