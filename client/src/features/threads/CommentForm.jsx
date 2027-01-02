import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '../../shared/ui/Button';

const MAX_COMMENT_LENGTH = 2000;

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
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: { body: '' },
  });

  const bodyValue = useWatch({ control, name: 'body' }) ?? '';
  const charCount = String(bodyValue).trim().length;
  const isOverLimit = charCount > MAX_COMMENT_LENGTH;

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
  const submitErrorId = `${fieldId}-submit-error`;
  const describedBy =
    [errors.body ? errorId : null, submitError ? submitErrorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <form
      className={`comment-form form-stack${compact ? ' comment-form--compact' : ''}`}
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
    >
      <div className="field">
        <div className="field__label-row">
          <label className="field__label" htmlFor={fieldId}>
            {compact ? 'Reply' : 'Add a comment'}
          </label>
          <span
            className={`field__hint${isOverLimit ? ' field__hint--limit' : ''}`}
            aria-live="polite"
          >
            {charCount.toLocaleString()} / {MAX_COMMENT_LENGTH.toLocaleString()}
          </span>
        </div>
        <textarea
          id={fieldId}
          rows={compact ? 3 : 4}
          autoFocus={autoFocus}
          disabled={disabled || isSubmitting}
          placeholder={placeholder}
          className={`field__textarea${compact ? ' field__textarea--compact' : ''}${
            errors.body ? ' field__textarea--error' : ''
          }`}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={describedBy}
          {...register('body', {
            validate: {
              required: (value) => value.trim().length > 0 || 'Write a reply before posting.',
              maxLength: (value) =>
                value.trim().length <= MAX_COMMENT_LENGTH ||
                'Keep replies to 2,000 characters or fewer.',
            },
          })}
        />
        {errors.body ? (
          <p id={errorId} className="field__error" role="alert">
            {errors.body.message}
          </p>
        ) : null}
        {submitError ? (
          <p id={submitErrorId} className="field__error" role="alert">
            {submitError}
          </p>
        ) : null}
      </div>

      <div className="comment-form__actions">
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={disabled || isSubmitting || !isValid}
        >
          {isSubmitting ? 'Posting...' : submitLabel}
        </Button>
        {onCancel ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
