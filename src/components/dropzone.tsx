import {useDropzone} from "react-dropzone";
import {useCallback, useMemo, useRef, useState} from "react";

type MediaFile = {
    file: File;
    objectUrl: string;
    kind: "audio" | "video";
}

type DropzoneProps = {
    onDragRejected?: (isRejected: boolean) => void;
    onFileSelected: (hasFile: boolean) => void;
    hasFile: boolean;
};

const Dropzone = ({ onDragRejected, hasFile, onFileSelected }: DropzoneProps) => {
    const [selected, setSelected] = useState<MediaFile | null>(null)
    const [progress, setProgress] = useState<number>(0)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const intervalRef = useRef<number | null>(null)
    const [showFileProgress, setShowFileProgress] = useState(true)

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles?.[0]
        if (!file) return

        // Reset previous state
        if (selected?.objectUrl) URL.revokeObjectURL(selected.objectUrl)
        setSelected(null)
        setProgress(0)
        setIsLoading(true)

        // Determine kind
        const kind: MediaFile["kind"] = file.type.startsWith("audio/") ? "audio" : "video"

        // Try to read to get real progress; fallback to simulated progress
        const reader = new FileReader()

        reader.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.min(99, Math.round((e.loaded / e.total) * 100))
                setProgress(percent)
            }
        }

        reader.onloadend = () => {
            setProgress(100)
            const objectUrl = URL.createObjectURL(file)
            setSelected({ file, objectUrl, kind })
            setIsLoading(false)
            if (intervalRef.current) {
                window.clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }

        // Some browsers do not emit onprogress reliably for local files. Simulate.
        if (!intervalRef.current) {
            intervalRef.current = window.setInterval(() => {
                setProgress((p) => (p < 95 ? p + 1 : p))
            }, 40)
        }

        // Read as array buffer to get progress events
        reader.readAsArrayBuffer(file)
        onFileSelected(true)
    }, [selected, onFileSelected])

    const handleRemoveFile = () => {
        if (selected?.objectUrl) URL.revokeObjectURL(selected.objectUrl);
        setSelected(null);
        onFileSelected(false); // Update parent state
    };

    const {getRootProps, getInputProps, isDragActive, isFocused, isDragAccept, isDragReject, open} = useDropzone({
        onDrop,
        accept: {
            "video/*": [],
            "audio/*": [],
        },
        multiple: false,
        noClick: true,
        noKeyboard: true,
    })

    const borderColor = useMemo(() => {
        if (isDragReject) {
            onDragRejected?.(!hasFile);
            return "border-red-400"
        }
        if (isDragAccept) {
            onDragRejected?.(false);
            return "border-emerald-500"
        }
        onDragRejected?.(false);
        if (isFocused || isDragActive) return "border-blue-400"
        return "border-muted-foreground/30"
    }, [isFocused, isDragActive, isDragAccept, isDragReject])

    return (
        <div className="rounded-2xl max-w-2xl mx-auto bg-[#f1fff7]">
            <div
                {...getRootProps()}
                className={`rounded-2xl border-2 ${borderColor} border-dashed p-8 transition-colors bg-background/40 text-center cursor-pointer select-none`}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-2xl">🎵</span>
                    </div>
                    <div className="text-lg font-semibold">Drag & drop audio or video</div>
                    <div className="text-sm text-muted-foreground">or</div>
                    <button
                        type="button"
                        onClick={open}
                        className="inline-flex items-center rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:opacity-50 border-emerald-800 border-2 border-l-8"
                    >
                        Choose file
                    </button>
                    <div className="text-xs text-muted-foreground mt-2">Supported: mp3, wav, m4a, mp4, webm, mov</div>
                </div>
            </div>

            {(isLoading || progress > 0) && (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-1">
                    <div className="text-sm">
                        <span className="text-muted-foreground">Loading</span>
                        <span className="font-medium ml-2">{progress}%</span>
                    </div>
                    <button
                        onClick={() => setShowFileProgress(!showFileProgress)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                        {showFileProgress ? 'Hide' : 'Show'}
                    </button>
                    </div>
                    {showFileProgress && (
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-500 transition-[width]"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    )}
                </div>
            )}

            {selected && !isLoading && (
                <div className="mt-6 space-y-3">
                    <div className="flex justify-between items-center">
                        <div className="text-sm text-muted-foreground">
                            Selected: {selected.file.name}
                        </div>
                        <button
                            onClick={handleRemoveFile}
                            className="text-red-600 hover:text-red-800 text-sm"
                        >
                            Remove
                        </button>
                    </div>
                    <div className="rounded-lg overflow-hidden bg-black/5">
                        {selected.kind === "video" ? (
                            <video src={selected.objectUrl} className="w-full max-h-[360px]" controls />
                        ) : (
                            <audio src={selected.objectUrl} className="w-full" controls />
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Dropzone