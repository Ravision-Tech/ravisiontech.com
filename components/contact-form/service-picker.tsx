import { SERVICES } from "@/lib/services";
import { cn } from "@/lib/utils";
import { labelClass } from "../../lib/helpers/contact-form-field-styles";

const OTHER_OPTIONS = ["Full Package", "Other", "Not Sure Yet"];

const tileClass =
  "group relative flex cursor-pointer items-center rounded-lg border border-border-field bg-background text-foreground transition-colors duration-200 hover:border-dim has-checked:border-highlight has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight";

const ServicePicker = ({ disabled }: { disabled?: boolean }) => {
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className={cn(labelClass, "mb-[0.45rem]")}>What do you need?</legend>
      <div className="grid grid-cols-2 gap-2 max-sm:grid-cols-1">
        {SERVICES.map(({ name, icon: Icon }) => (
          <label key={name} className={cn(tileClass, "gap-3 px-4 py-3 text-[0.85rem] font-semibold")}>
            <input type="radio" name="service" value={name} className="sr-only" required />
            <Icon className="h-5 w-5 shrink-0 text-dim transition-[color,rotate,scale] duration-300 group-has-checked:scale-110 group-has-checked:rotate-6 group-has-checked:text-highlight" />
            {name}
          </label>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {OTHER_OPTIONS.map((name) => (
          <label key={name} className={cn(tileClass, "justify-center px-2 py-2 text-center text-[0.78rem]")}>
            <input type="radio" name="service" value={name} className="sr-only" required />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default ServicePicker;
