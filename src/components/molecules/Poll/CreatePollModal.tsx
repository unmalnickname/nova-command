import * as React from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Input, Textarea } from '@/components/atoms/Input'
import { X, Plus, Trash2, BarChart3, Clock, Eye, EyeOff, CheckSquare } from 'lucide-react'

export interface PollOption {
  id: string
  text: string
}

export interface CreatePollData {
  question: string
  options: PollOption[]
  multipleChoice: boolean
  anonymous: boolean
  endsAt?: number
}

export interface CreatePollModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CreatePollData) => void
  isSubmitting?: boolean
}

export function CreatePollModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
}: CreatePollModalProps) {
  const [question, setQuestion] = React.useState('')
  const [options, setOptions] = React.useState<PollOption[]>([
    { id: crypto.randomUUID(), text: '' },
    { id: crypto.randomUUID(), text: '' },
  ])
  const [multipleChoice, setMultipleChoice] = React.useState(false)
  const [anonymous, setAnonymous] = React.useState(false)
  const [hasEndTime, setHasEndTime] = React.useState(false)
  const [endTime, setEndTime] = React.useState('')

  // Reset form when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setQuestion('')
      setOptions([
        { id: crypto.randomUUID(), text: '' },
        { id: crypto.randomUUID(), text: '' },
      ])
      setMultipleChoice(false)
      setAnonymous(false)
      setHasEndTime(false)
      setEndTime('')
    }
  }, [isOpen])

  const addOption = () => {
    if (options.length < 10) {
      setOptions([...options, { id: crypto.randomUUID(), text: '' }])
    }
  }

  const removeOption = (id: string) => {
    if (options.length > 2) {
      setOptions(options.filter((o) => o.id !== id))
    }
  }

  const updateOption = (id: string, text: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, text } : o)))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate
    if (!question.trim()) return
    const validOptions = options.filter((o) => o.text.trim())
    if (validOptions.length < 2) return

    let endsAt: number | undefined
    if (hasEndTime && endTime) {
      endsAt = new Date(endTime).getTime()
      if (endsAt <= Date.now()) {
        return // End time must be in the future
      }
    }

    onSubmit({
      question: question.trim(),
      options: validOptions.map((o) => ({ id: o.id, text: o.text.trim() })),
      multipleChoice,
      anonymous,
      endsAt,
    })
  }

  const isValid =
    question.trim() &&
    options.filter((o) => o.text.trim()).length >= 2 &&
    (!hasEndTime || (endTime && new Date(endTime).getTime() > Date.now()))

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg mx-4 bg-nova-card border border-border-subtle rounded-lg shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-accent-primary" />
            <h2 className="text-lg font-semibold text-text-primary">Create Poll</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Question */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Question
            </label>
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What would you like to ask?"
              className="min-h-[80px]"
              maxLength={500}
            />
            <div className="text-xs text-text-muted mt-1 text-right">
              {question.length}/500
            </div>
          </div>

          {/* Options */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Options
            </label>
            <div className="space-y-2">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-2">
                  <span className="text-xs text-text-muted w-5">{index + 1}.</span>
                  <Input
                    value={option.text}
                    onChange={(e) => updateOption(option.id, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    maxLength={100}
                    className="flex-1"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(option.id)}
                      className="p-1.5 text-text-muted hover:text-accent-danger hover:bg-accent-danger/10 rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {options.length < 10 && (
              <button
                type="button"
                onClick={addOption}
                className="mt-2 flex items-center gap-1.5 text-sm text-accent-primary hover:text-accent-primary/80 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add option
              </button>
            )}
          </div>

          {/* Settings */}
          <div className="space-y-3 pt-2 border-t border-border-subtle">
            {/* Multiple choice */}
            <label className="flex items-center gap-3 cursor-pointer group">
              <div
                className={cn(
                  'w-5 h-5 rounded border flex items-center justify-center transition-colors',
                  multipleChoice
                    ? 'bg-accent-primary border-accent-primary'
                    : 'border-border-subtle group-hover:border-border-hover'
                )}
              >
                {multipleChoice && <CheckSquare className="h-3.5 w-3.5 text-white" />}
              </div>
              <div className="flex-1">
                <span className="text-sm text-text-primary">Allow multiple choices</span>
                <p className="text-xs text-text-muted">Users can select more than one option</p>
              </div>
              <input
                type="checkbox"
                checked={multipleChoice}
                onChange={(e) => setMultipleChoice(e.target.checked)}
                className="sr-only"
              />
            </label>

            {/* Anonymous */}
            <label className="flex items-center gap-3 cursor-pointer group">
              <div
                className={cn(
                  'w-5 h-5 rounded border flex items-center justify-center transition-colors',
                  anonymous
                    ? 'bg-accent-primary border-accent-primary'
                    : 'border-border-subtle group-hover:border-border-hover'
                )}
              >
                {anonymous && (anonymous ? <EyeOff className="h-3.5 w-3.5 text-white" /> : <Eye className="h-3.5 w-3.5 text-white" />)}
              </div>
              <div className="flex-1">
                <span className="text-sm text-text-primary">Anonymous voting</span>
                <p className="text-xs text-text-muted">Hide who voted for what</p>
              </div>
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="sr-only"
              />
            </label>

            {/* End time */}
            <label className="flex items-center gap-3 cursor-pointer group">
              <div
                className={cn(
                  'w-5 h-5 rounded border flex items-center justify-center transition-colors',
                  hasEndTime
                    ? 'bg-accent-primary border-accent-primary'
                    : 'border-border-subtle group-hover:border-border-hover'
                )}
              >
                {hasEndTime && <Clock className="h-3.5 w-3.5 text-white" />}
              </div>
              <div className="flex-1">
                <span className="text-sm text-text-primary">Set end time</span>
                <p className="text-xs text-text-muted">Automatically close the poll</p>
              </div>
              <input
                type="checkbox"
                checked={hasEndTime}
                onChange={(e) => setHasEndTime(e.target.checked)}
                className="sr-only"
              />
            </label>

            {hasEndTime && (
              <div className="pl-8">
                <Input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t border-border-subtle">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid || isSubmitting}
              loading={isSubmitting}
            >
              Create Poll
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreatePollModal
