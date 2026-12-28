function StockSearch({ label, value, onChange, className = '', ...props }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={label}
      aria-label={label}
      className={`w-full min-w-0 rounded bg-neutral-900 px-2.5 py-1.5 placeholder:text-neutral-500 ${className}`}
      {...props}
    />
  )
}

export default StockSearch
