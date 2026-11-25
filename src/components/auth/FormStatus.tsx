export function FormStatus({ error, message }: { error?: string; message?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-control border border-error px-3 py-2 text-sm text-error">
        {error}
      </p>
    );
  }
  if (message) {
    return (
      <p role="status" className="rounded-control bg-soft px-3 py-2 text-sm text-heading">
        {message}
      </p>
    );
  }
  return null;
}
