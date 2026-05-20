export function mapFieldErrors(errors = []) {
  const map = {};
  errors.forEach((err) => {
    const key = err.path;
    if (key) map[key] = err.msg;
  });
  return map;
}

export function FieldError({ name, errors }) {
  if (!errors?.[name]) return null;
  return <p className="mt-1 text-sm text-red-600">{errors[name]}</p>;
}
