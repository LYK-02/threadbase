import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../shared/ui/Button';

export function CommentForm({
  onSubmit,
  submitLabel = 'Post Reply',
  placeholder = 'Add a note, question, or counterexample...',
  compact = false,
  onCancel,
  disabled = false,
  autoFocus = false,
  fieldId = 'comment-body',
}) {
  const [submitError, setSubmitError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: { body: '' },
  });

  const handleFormSubmit = async (values) => {
    setSubmitError('');
    const trimmed = values.body.trim();
    try {
      await onSubmit(trimmed);
      reset({ body: '' });
    } catch (err) {
      const message =
        err?.error?.message || err?.message || 'Reply failed. Try again.';
      setSubmitError(message);
    }
  };

  const errorId = `${fieldId}-error`;

  return (
    <form className="form-stack" onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <div className="field">
        <div className="field__label-row">
          <label className="field__label" htmlFor={fieldId}>
            {compact ? 'Reply' : 'Add Comment'}
          </label>
          <span className="field__hint">Max 2,000 characters</span>
        </div>
        <textarea
          id={fieldId}
          autoFocus={autoFocus}
          disabled={disabled || isSubmitting}
          placeholder={placeholder}
          className={`field__textarea${compact ? ' field__textarea--compact' : ''}${
            errors.body ? ' field__textarea--error' : ''
          }`}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? errorId : undefined}
          {...register('body', {
            validate: {
              required: (value) => value.trim().length > 0 || 'Write a reply before posting.',
              maxLength: (value) =>
                value.trim().length <= 2000 || 'Keep replies to 2,000 characters or fewer.',
            },
          })}
        />
        {errors.body ? (
          <p id={errorId} className="field__error" role="alert">
            {errors.body.message}
          </p>
        ) : null}
        {submitError ? (
          <p className="field__error" role="alert">
            {submitError}
          </p>
        ) : null}
      </div>

      <div className="post-card__actions">
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={disabled || isSubmitting || !isValid}
        >
          {isSubmitting ? 'Posting...' : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
