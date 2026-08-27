import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useState } from "react";

const DateInput = ({ label, value, onChange }) => {
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleCalendarToggle = () => {
    setCalendarOpen(!calendarOpen);
  };

  return (
    <div className="space-y-2">
      <label className="ti-form-label mb-0" onClick={handleCalendarToggle}>
        {label}
      </label>
      <DatePicker
        selected={value}
        onChange={onChange}
        onBlur={onChange}
        open={calendarOpen}
        onClickOutside={() => setCalendarOpen(false)}
      />
    </div>
  );
};

export default DateInput;
