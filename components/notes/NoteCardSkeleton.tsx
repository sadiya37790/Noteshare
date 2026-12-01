export function NoteCardSkeleton() {
  return (
    <div className="card p-4 flex flex-col gap-3 animate-pulse">
      <div className="flex justify-between">
        <div className="h-5 w-28 rounded-full bg-gray-200 dark:bg-gray-800" />
        <div className="h-4 w-10 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
      </div>
      <div className="h-3.5 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
      <div className="flex gap-2">
        <div className="h-5 w-12 rounded-full bg-gray-200 dark:bg-gray-800" />
        <div className="h-5 w-12 rounded-full bg-gray-200 dark:bg-gray-800" />
      </div>
      <div className="mt-auto pt-2 border-t border-gray-100 dark:border-gray-800 flex justify-between">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-full bg-gray-200 dark:bg-gray-800" />
          <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
        </div>
        <div className="flex gap-3">
          <div className="h-3 w-10 rounded bg-gray-200 dark:bg-gray-800" />
          <div className="h-3 w-10 rounded bg-gray-200 dark:bg-gray-800" />
        </div>
      </div>
    </div>
  );
}
