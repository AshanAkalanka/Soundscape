export const ErrorState = ({ title = 'Something went wrong', message, onRetry }) => (
  <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-6 text-left">
    <h2 className="text-lg font-semibold text-red-100">{title}</h2>
    <p className="mt-2 text-sm leading-6 text-red-100/75">{message}</p>
    {onRetry ? (
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-red-100"
      >
        Retry
      </button>
    ) : null}
  </div>
)

