import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import { cn, useLatest } from './utils';

/* Context-driven form. Field values and validation live in <Form>; <FormItem> binds a named field through a render prop. Error text is WCAG AA: #B71C1C light / #FF6B66 dark. */

export type MerachFormLayout = 'vertical' | 'horizontal';
export type MerachFormValues = Record<string, unknown>;
export type MerachFormErrors = Record<string, string>;

export interface MerachFormRule {
  /** `true` uses the default message; a string is used as the message. */
  required?: boolean | string;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  /** Message used when a rule fails without its own text. */
  message?: string;
  /** Custom check. Return `true`/`undefined`/`null` to pass, a string for the message, or `false` to use `message`. */
  validator?: (
    value: unknown,
    values: MerachFormValues,
  ) => boolean | string | null | undefined | Promise<boolean | string | null | undefined>;
}

/** Props handed to the field control by the `FormItem` render prop. */
export interface MerachFormField {
  id: string;
  name: string | undefined;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  disabled: boolean;
  invalid: boolean;
  'aria-invalid': boolean | undefined;
  'aria-describedby': string | undefined;
  'aria-required': boolean | undefined;
}

interface FormContextValue {
  values: MerachFormValues;
  errors: Record<string, string | undefined>;
  layout: MerachFormLayout;
  labelWidth: number;
  disabled: boolean;
  setFieldValue: (name: string, value: unknown) => void;
  validateField: (name: string) => Promise<void>;
  registerField: (name: string, getRules: () => MerachFormRule[]) => () => void;
}

const noop = (): void => {};
const EMPTY_CONTEXT: FormContextValue = {
  values: {},
  errors: {},
  layout: 'vertical',
  labelWidth: 96,
  disabled: false,
  setFieldValue: noop,
  validateField: async () => undefined,
  registerField: () => noop,
};
const FormContext = createContext<FormContextValue>(EMPTY_CONTEXT);

function isEmpty(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

async function runRules(
  rules: MerachFormRule[],
  value: unknown,
  values: MerachFormValues,
): Promise<string | undefined> {
  const text = typeof value === 'string' ? value : value == null ? '' : String(value);
  for (const rule of rules) {
    if (rule.required && isEmpty(value)) {
      return typeof rule.required === 'string' ? rule.required : (rule.message ?? 'This field is required');
    }
    if (rule.minLength !== undefined && text && text.length < rule.minLength) {
      return rule.message ?? `Minimum length is ${rule.minLength}`;
    }
    if (rule.maxLength !== undefined && text.length > rule.maxLength) {
      return rule.message ?? `Maximum length is ${rule.maxLength}`;
    }
    if (rule.pattern && text && !new RegExp(rule.pattern).test(text)) {
      return rule.message ?? 'Invalid format';
    }
    if (rule.validator) {
      try {
        const result = await rule.validator(value, values);
        if (typeof result === 'string') return result;
        if (result === false) return rule.message ?? 'Invalid value';
      } catch (error) {
        return rule.message ?? (error instanceof Error && error.message ? error.message : 'Invalid value');
      }
    }
  }
  return undefined;
}

export interface MerachFormProps {
  /** @default "vertical" */
  layout?: MerachFormLayout;
  /** Horizontal label column width in pixels.
   * @default 96 */
  labelWidth?: number;
  /** Initial values for the uncontrolled value store. */
  initialValues?: MerachFormValues;
  /** Fired with all values when every rule passes. */
  onSubmit?: (values: MerachFormValues) => void;
  /** Fired with failed fields (name → message) when validation blocks submission. */
  onValidationFail?: (errors: MerachFormErrors, values: MerachFormValues) => void;
  onValuesChange?: (values: MerachFormValues, name: string) => void;
  /** Disables every field control.
   * @default false */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export const Form: React.FC<MerachFormProps> = ({
  layout = 'vertical',
  labelWidth = 96,
  initialValues,
  onSubmit,
  onValidationFail,
  onValuesChange,
  disabled = false,
  className,
  style,
  children,
}) => {
  const [values, setValues] = useState<MerachFormValues>(() => ({ ...initialValues }));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const fields = useRef(new Map<string, () => MerachFormRule[]>());
  const validations = useRef(new Map<string, symbol>());
  const submitVersion = useRef(0);
  const mounted = useRef(false);
  const latest = useLatest({ values, errors, disabled, onSubmit, onValidationFail, onValuesChange });

  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      submitVersion.current += 1;
      validations.current.clear();
    };
  }, []);

  const validateField = useCallback(async (name: string) => {
    if (latest.current.disabled) return;
    const getRules = fields.current.get(name);
    if (!getRules) return;
    const current = latest.current.values;
    const token = Symbol();
    validations.current.set(name, token);
    const message = await runRules(getRules(), current[name], current);
    if (!mounted.current || validations.current.get(name) !== token) return;
    validations.current.delete(name);
    if (latest.current.disabled || !Object.is(latest.current.values[name], current[name])) return;
    setErrors((prev) => (prev[name] === message ? prev : { ...prev, [name]: message }));
  }, [latest]);

  const setFieldValue = useCallback(
    (name: string, value: unknown) => {
      if (latest.current.disabled) return;
      const next = { ...latest.current.values, [name]: value };
      latest.current.values = next;
      setValues(next);
      latest.current.onValuesChange?.(next, name);
      // Keep validating edits while an error or a pending check is visible.
      if (validations.current.has(name) || latest.current.errors[name] !== undefined) void validateField(name);
    },
    [latest, validateField],
  );

  const registerField = useCallback((name: string, getRules: () => MerachFormRule[]) => {
    fields.current.set(name, getRules);
    return () => {
      if (fields.current.get(name) === getRules) {
        fields.current.delete(name);
        validations.current.delete(name);
      }
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (latest.current.disabled) return;
    const version = ++submitVersion.current;
    validations.current.clear();
    const current = latest.current.values;
    const entries = [...fields.current];
    const results = await Promise.all(entries.map(async ([name, getRules]) => (
      [name, await runRules(getRules(), current[name], current)] as const
    )));
    if (!mounted.current || submitVersion.current !== version || latest.current.disabled ||
      latest.current.values !== current || entries.length !== fields.current.size ||
      entries.some(([name, getRules]) => fields.current.get(name) !== getRules)) return;
    validations.current.clear();
    setErrors(Object.fromEntries(results));
    const failed = Object.fromEntries(results.filter((entry): entry is readonly [string, string] => entry[1] !== undefined));
    if (Object.keys(failed).length > 0) latest.current.onValidationFail?.(failed, current);
    else latest.current.onSubmit?.(current);
  };

  const context = useMemo<FormContextValue>(
    () => ({ values, errors, layout, labelWidth, disabled, setFieldValue, validateField, registerField }),
    [values, errors, layout, labelWidth, disabled, setFieldValue, validateField, registerField],
  );

  return (
    <FormContext.Provider value={context}>
      <form noValidate onSubmit={handleSubmit} className={cn('m-0 min-w-0', className)} style={style}>
        <fieldset disabled={disabled} className="m-0 flex min-w-0 flex-col gap-5 border-0 p-0">
          {children}
        </fieldset>
      </form>
    </FormContext.Provider>
  );
};

Form.displayName = 'Merach.Form';

export interface MerachFormItemProps {
  /** Field name inside the form value store. */
  name?: string;
  label?: ReactNode;
  /** Adds a required rule and the asterisk. Implied by any rule with `required`. */
  required?: boolean;
  rules?: MerachFormRule[];
  helperText?: ReactNode;
  /** Controlled error message; `false` hides the validated error. */
  error?: string | false;
  /** A control node, or a render prop receiving the field bindings. */
  children?: ReactNode | ((field: MerachFormField) => ReactNode);
  className?: string;
  style?: CSSProperties;
}

export const FormItem: React.FC<MerachFormItemProps> = ({
  name,
  label,
  required,
  rules,
  helperText,
  error,
  children,
  className,
  style,
}) => {
  const ctx = useContext(FormContext);
  const id = useId();
  const fieldId = `${id}-${name ?? 'item'}`;
  const helpId = `${fieldId}-help`;
  const isRequired = required ?? rules?.some((rule) => Boolean(rule.required));
  const registerField = ctx.registerField;
  const latestRules = useLatest([
    ...(required && !rules?.some((rule) => rule.required) ? [{ required: true } satisfies MerachFormRule] : []),
    ...(rules ?? []),
  ]);

  useEffect(() => {
    if (!name) return;
    return registerField(name, () => latestRules.current);
  }, [name, latestRules, registerField]);

  const message =
    error === false ? undefined : typeof error === 'string' ? error : name ? ctx.errors[name] : undefined;

  const field: MerachFormField = {
    id: fieldId,
    name,
    value: name ? ctx.values[name] : undefined,
    onChange: (value) => {
      if (name) ctx.setFieldValue(name, value);
    },
    onBlur: () => {
      if (name) void ctx.validateField(name);
    },
    disabled: ctx.disabled,
    invalid: message !== undefined,
    'aria-invalid': message !== undefined ? true : undefined,
    'aria-describedby': message !== undefined || helperText ? helpId : undefined,
    'aria-required': isRequired || undefined,
  };

  const horizontal = ctx.layout === 'horizontal';

  return (
    <div
      className={cn('min-w-0', horizontal ? 'grid items-start gap-x-4 gap-y-1.5' : 'flex flex-col gap-1.5', className)}
      style={horizontal ? { gridTemplateColumns: `${ctx.labelWidth}px minmax(0, 1fr)`, ...style } : style}
    >
      {label ? (
        <label
          htmlFor={fieldId}
          className={cn(
            'flex items-center gap-0.5 text-[14px] font-medium leading-[1.5] text-[var(--foreground)]',
            horizontal && 'justify-end pt-2 text-right',
          )}
        >
          {label}
          {isRequired && (
            <span aria-hidden className="text-[#B71C1C] dark:text-[#FF6B66]">
              *
            </span>
          )}
        </label>
      ) : (
        horizontal && <span aria-hidden style={{ width: ctx.labelWidth }} />
      )}

      <div className={cn('flex min-w-0 flex-col gap-1.5', horizontal && 'col-start-2')}>
        {typeof children === 'function' ? children(field) : children}
        {(message !== undefined || helperText) && (
          <p
            id={helpId}
            role={message !== undefined ? 'alert' : undefined}
            className={cn(
              'm-0 text-[12px] leading-[1.5]',
              message !== undefined ? 'text-[#B71C1C] dark:text-[#FF6B66]' : 'text-[var(--muted)]',
            )}
          >
            {message ?? helperText}
          </p>
        )}
      </div>
    </div>
  );
};

FormItem.displayName = 'Merach.FormItem';
