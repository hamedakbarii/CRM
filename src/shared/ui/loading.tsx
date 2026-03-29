import { CircularProgress } from "@mui/material";

export default function Loading() {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm z-99!">
            <div className="flex flex-col items-center gap-4">
                <CircularProgress size={60} thickness={4} />
                <span className="text-gray-700 text-sm animate-pulse">
                    در حال بارگذاری...
                </span>
            </div>
        </div>
    );
}
