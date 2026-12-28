// A small row of buttons where one option is active.
function Segmented({
  label,
  options,
  value,
  onChange,
  small = false,
  className = '',
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex ${small ? 'gap-0.5 text-xs' : 'rounded-md bg-neutral-900 p-1'} ${className}`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          aria-label={option.name}
          title={option.name}
          onClick={() => onChange(option.value)}
          className={`cursor-pointer rounded text-neutral-400 hover:text-white aria-pressed:bg-neutral-700 aria-pressed:text-white ${small ? 'px-2 py-1' : 'flex-1 px-3 py-1.5'}`}
        >
          {option.label ?? option.value}
        </button>
      ))}
    </div>
  )
}

export default Segmented
