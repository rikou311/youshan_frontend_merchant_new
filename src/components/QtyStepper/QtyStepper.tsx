import styles from "@/components/ProductCount/ProductCount.module.scss";

interface QtyStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

const QtyStepper = ({ value, max, onChange }: QtyStepperProps) => {
  const decrement = () => {
    if (value === 0) return;
    onChange(value - 1 >= 1 ? value - 1 : 0);
  };

  const increment = () => {
    const next = value + 1;
    if (next <= max) onChange(next);
  };

  const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number(e.target.value) >= 0 ? Number(e.target.value) : 0;
    onChange(num <= max ? num : max);
  };

  return (
    <div className={styles.countBox}>
      <button type="button" className={styles.minus} onClick={decrement} aria-label="减少">
        −
      </button>
      <input
        min={0}
        max={max}
        type="number"
        name="qty"
        value={value}
        onChange={onChangeHandler}
        className={styles.input}
      />
      <button type="button" className={styles.plus} onClick={increment} aria-label="增加">
        +
      </button>
    </div>
  );
};

export default QtyStepper;
