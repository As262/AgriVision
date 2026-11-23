import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DiseaseDetection, { DiseaseModelMetrics } from './pages/DiseaseDetection.jsx'
import { api } from './lib/api.js'

vi.mock('./lib/api.js', async importOriginal => ({ ...await importOriginal(), api: vi.fn() }))
const metadata = { name: 'Supplied rice classifier', architecture: 'MobileNetV3', classes: ['bacterial_leaf_blight', 'healthy'], metrics: { caveat: 'Independent test accuracy is unverified.', best_val_macro_f1: 0.8041275901 } }
const detection = { id: 'd1', predicted_disease: 'bacterial_leaf_blight', confidence: 89.123, filename: 'leaf.png', created_at: '2026-11-23T05:00:00Z', confidence_note: 'Uncalibrated model score, not a confirmed diagnosis.' }
const savedPlan = { id: 'g1', prediction_id: 'd1', created_at: '2026-11-23T05:01:00Z', cached: false, advice: { summary: 'Check your rice field before taking action.', actions: [{ title: 'Inspect nearby leaves', reason: 'A photograph is not a confirmed diagnosis.', steps: ['Look for similar symptoms across the field.'], priority: 'high' }], cautions: ['Confirm the condition with a local expert.'] } }
let total, failUpload, uploadCount, guidanceError, guidancePromise, existingGuidance, guidancePlan
beforeEach(() => {
  total = 0; failUpload = false; uploadCount = 0
  guidanceError = ''; guidancePromise = null; existingGuidance = false; guidancePlan = savedPlan
  URL.createObjectURL = vi.fn(() => 'blob:rice-preview')
  URL.revokeObjectURL = vi.fn()
  api.mockReset()
  api.mockImplementation(async (path, options = {}) => {
    if (path === '/disease/model') return metadata
    if (path.endsWith('/recommendations')) {
      if (options.method !== 'POST') return { items: existingGuidance ? [guidancePlan] : [], total: existingGuidance ? 1 : 0 }
      if (guidanceError) throw new Error(guidanceError)
      return guidancePromise || guidancePlan
    }
    if (options.method === 'POST') { uploadCount++; if (failUpload) throw new Error('Image could not be decoded.'); return detection }
    return { items: total ? [detection] : [], total }
  })
})
function image(name = 'leaf.png', type = 'image/png') { return new File(['leaf data'], name, { type }) }
async function ready() { render(<DiseaseDetection />); await screen.findByText('Supplied rice classifier · MobileNetV3') }
describe('rice disease detection', () => {
  it('shows honest model limits and private empty history', async () => {
    await ready()
    expect(screen.getByText('Independent test accuracy is unverified.')).toBeInTheDocument()
    expect(screen.getByText('0.804')).toBeInTheDocument()
    expect(screen.getByText(/Supported classes: Bacterial Leaf Blight, Healthy/)).toBeInTheDocument()
    expect(screen.getByText('No detections yet.')).toBeInTheDocument()
    expect(screen.getByText('Private to your account')).toBeInTheDocument()
  })
  it('requires a photograph before running detection', async () => {
    const interaction = userEvent.setup(); await ready()
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a rice leaf photograph')
    expect(uploadCount).toBe(0)
  })
  it('rejects unsupported image types, empty files and files over 5 MB', async () => {
    const interaction = userEvent.setup({ applyAccept: false }); await ready()
    const input = screen.getByLabelText('Rice leaf image')
    await interaction.upload(input, image('document.pdf', 'application/pdf'))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a JPEG, PNG or WebP image.')
    await interaction.upload(input, new File([], 'empty.png', { type: 'image/png' }))
    expect(screen.getByRole('alert')).toHaveTextContent('This file is empty.')
    await interaction.upload(input, new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }))
    expect(screen.getByRole('alert')).toHaveTextContent('5 MB or less')
    expect(screen.queryByAltText('Selected rice leaf photograph')).not.toBeInTheDocument()
    expect(uploadCount).toBe(0)
  })
  it('uploads a multipart file, shows readable classification and refreshes history', async () => {
    const interaction = userEvent.setup(); await ready()
    const file = image(); await interaction.upload(screen.getByLabelText('Rice leaf image'), file)
    expect(screen.getByAltText('Selected rice leaf photograph')).toHaveAttribute('src', 'blob:rice-preview')
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    const result = screen.getByRole('region', { name: 'Disease classification result' })
    expect(await within(result).findByRole('heading', { name: 'Bacterial Leaf Blight' })).toBeInTheDocument()
    expect(within(result).getByText('89.1%')).toBeInTheDocument()
    expect(within(result).getByText('Uncalibrated model score, not a confirmed diagnosis.')).toBeInTheDocument()
    const request = api.mock.calls.find(([, options]) => options?.method === 'POST')
    expect(request[0]).toBe('/disease/predictions')
    expect(request[1].body).toBeInstanceOf(FormData)
    expect(request[1].body.get('file')).toBe(file)
    expect(api.mock.calls.filter(([path]) => path.startsWith('/disease/predictions?'))).toHaveLength(2)
  })
  it('clears stale results on file change and revokes preview URLs', async () => {
    const interaction = userEvent.setup(); await ready()
    const input = screen.getByLabelText('Rice leaf image')
    await interaction.upload(input, image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    await screen.findByRole('heading', { name: 'Bacterial Leaf Blight' })
    await interaction.upload(input, image('second.jpg', 'image/jpeg'))
    expect(screen.queryByRole('heading', { name: 'Bacterial Leaf Blight' })).not.toBeInTheDocument()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:rice-preview')
    await interaction.click(screen.getByRole('button', { name: 'Clear image' }))
    expect(input.files).toHaveLength(0)
    expect(screen.queryByAltText('Selected rice leaf photograph')).not.toBeInTheDocument()
  })
  it('allows retry after an upload error without losing the chosen image', async () => {
    failUpload = true; const interaction = userEvent.setup(); await ready()
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Image could not be decoded.')
    expect(screen.getByAltText('Selected rice leaf photograph')).toBeInTheDocument()
    failUpload = false; await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(await screen.findByRole('heading', { name: 'Bacterial Leaf Blight' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
  it('disables file changes and duplicate submits while inference is running', async () => {
    const interaction = userEvent.setup(); await ready()
    let complete
    api.mockImplementationOnce(() => new Promise(resolve => { complete = resolve }))
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(screen.getByLabelText('Rice leaf image')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Clear image' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Analysing your leaf…' })).toBeDisabled()
    complete(detection)
    await screen.findByRole('heading', { name: 'Bacterial Leaf Blight' })
    expect(screen.getByLabelText('Rice leaf image')).toBeEnabled()
  })
  it('paginates only the private disease history endpoint', async () => {
    total = 41; const interaction = userEvent.setup(); await ready()
    const history = screen.getByRole('region', { name: 'Private disease detection history' })
    expect(within(history).getByText('Bacterial Leaf Blight')).toBeInTheDocument()
    await interaction.click(within(history).getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(api).toHaveBeenCalledWith('/disease/predictions?limit=20&skip=20'))
    await interaction.click(within(history).getByRole('button', { name: 'Previous' }))
    await waitFor(() => expect(within(history).getByRole('button', { name: 'Previous' })).toBeDisabled())
  })
  it('revokes the preview when the page is unmounted', async () => {
    const interaction = userEvent.setup(); const view = render(<DiseaseDetection />)
    await screen.findByText('Supplied rice classifier · MobileNetV3')
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image()); view.unmount()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:rice-preview')
  })
  it('blocks detection when model metadata is unavailable and allows a retry', async () => {
    const interaction = userEvent.setup()
    api.mockImplementationOnce(async () => { throw new Error('Disease model is unavailable.') })
    render(<DiseaseDetection />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Disease model is unavailable.')
    expect(screen.getByRole('button', { name: 'Detect disease' })).toBeDisabled()
    await interaction.click(screen.getByRole('button', { name: 'Try again' }))
    await screen.findByText('Supplied rice classifier · MobileNetV3')
    expect(screen.getByRole('button', { name: 'Detect disease' })).toBeEnabled()
  })
  it('labels supplied chart accuracy as evidence with its provenance', async () => {
    const supplied = { ...metadata, metrics: { ...metadata.metrics, supplied_confusion_matrix: { accuracy: 201 / 259, correct_count: 201, sample_count: 259, provenance: 'Supplied chart; not rerun or independently verified.' } } }
    api.mockImplementationOnce(async () => supplied)
    render(<DiseaseDetection />)
    expect(await screen.findByText('77.61%')).toBeInTheDocument()
    expect(screen.getByText('Supplied chart; not rerun or independently verified.')).toBeInTheDocument()
    expect(screen.getByText(/201\/259 images in the chart/)).toBeInTheDocument()
  })
  it('automatically requests guidance once using the saved detection ID', async () => {
    const interaction = userEvent.setup(); await ready()
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(await screen.findByText(savedPlan.advice.summary)).toBeInTheDocument()
    const requests = api.mock.calls.filter(([path, options]) => path.endsWith('/recommendations') && options?.method === 'POST')
    expect(requests).toHaveLength(1)
    expect(requests[0][0]).toBe('/disease/predictions/d1/recommendations')
    expect(requests[0][1].body).toBeUndefined()
    expect(screen.getByRole('heading', { name: 'Bacterial Leaf Blight' })).toBeInTheDocument()
    expect(screen.getByText('Look for similar symptoms across the field.')).toBeInTheDocument()
  })
  it.each(['Daily guidance quota reached.', 'Groq is not configured (503).'])('keeps classification visible when guidance fails: %s', async message => {
    guidanceError = message
    const interaction = userEvent.setup(); await ready()
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.getByRole('heading', { name: 'Bacterial Leaf Blight' })).toBeInTheDocument()
    expect(screen.getByText('89.1%')).toBeInTheDocument()
    expect(screen.getByLabelText('Rice leaf image')).toBeEnabled()
    guidanceError = ''
    await interaction.click(screen.getByRole('button', { name: 'Retry guidance' }))
    expect(await screen.findByText(savedPlan.advice.summary)).toBeInTheDocument()
    expect(uploadCount).toBe(1)
  })
  it('reopens saved guidance using GET without spending a generation request', async () => {
    total = 1; existingGuidance = true
    const interaction = userEvent.setup(); await ready()
    await interaction.click(screen.getByRole('button', { name: 'View result & guidance' }))
    expect(await screen.findByText(savedPlan.advice.summary)).toBeInTheDocument()
    expect(api.mock.calls.find(([path]) => path.endsWith('/recommendations'))[1].method).toBeUndefined()
    expect(api.mock.calls.some(([, options]) => options?.method === 'POST')).toBe(false)
    expect(screen.getByRole('heading', { name: 'Bacterial Leaf Blight' })).toBeInTheDocument()
  })
  it('offers explicit generation when a history record has no saved guidance', async () => {
    total = 1; const interaction = userEvent.setup(); await ready()
    await interaction.click(screen.getByRole('button', { name: 'View result & guidance' }))
    await screen.findByText('No saved guidance for this detection yet.')
    expect(api.mock.calls.some(([, options]) => options?.method === 'POST')).toBe(false)
    await interaction.click(screen.getByRole('button', { name: 'Get guidance' }))
    expect(await screen.findByText(savedPlan.advice.summary)).toBeInTheDocument()
  })
  it.each(['clear', 'change'])('ignores late guidance after %s while leaving controls usable', async action => {
    let complete
    guidancePromise = new Promise(resolve => { complete = resolve })
    const interaction = userEvent.setup(); await ready()
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(await screen.findByText('Preparing your next steps…')).toBeInTheDocument()
    expect(screen.getByLabelText('Rice leaf image')).toBeEnabled()
    const request = api.mock.calls.find(([path]) => path.endsWith('/recommendations'))
    if (action === 'clear') await interaction.click(screen.getByRole('button', { name: 'Clear image' }))
    else await interaction.upload(screen.getByLabelText('Rice leaf image'), image('new-leaf.jpg', 'image/jpeg'))
    expect(request[1].signal.aborted).toBe(true)
    await act(async () => complete(savedPlan))
    expect(screen.queryByText(savedPlan.advice.summary)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bacterial Leaf Blight' })).not.toBeInTheDocument()
  })
  it('renders guidance HTML as plain text', async () => {
    guidancePlan = { ...savedPlan, advice: { ...savedPlan.advice, summary: '<img src=x onerror=alert(1)>', actions: [{ ...savedPlan.advice.actions[0], title: '<script>alert(1)</script>' }] } }
    const interaction = userEvent.setup(); await ready()
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument()
    expect(document.querySelector('script')).toBeNull()
    expect(document.querySelector('img[src="x"]')).toBeNull()
  })
  it('never attaches an older plan to a newer classification', async () => {
    let finishOld
    guidancePromise = new Promise(resolve => { finishOld = resolve })
    const interaction = userEvent.setup(); await ready()
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image())
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    await screen.findByText('Preparing your next steps…')
    const normalApi = api.getMockImplementation()
    api.mockImplementation(async (path, options = {}) => {
      if (path === '/disease/predictions' && options.method === 'POST') return { ...detection, id: 'd2', predicted_disease: 'healthy_rice_leaf' }
      if (path.includes('/d2/recommendations')) return { ...savedPlan, prediction_id: 'd2', advice: { ...savedPlan.advice, summary: 'Keep monitoring your healthy rice leaf.' } }
      return normalApi(path, options)
    })
    await interaction.upload(screen.getByLabelText('Rice leaf image'), image('new.png'))
    await interaction.click(screen.getByRole('button', { name: 'Detect disease' }))
    await screen.findByText('Keep monitoring your healthy rice leaf.')
    await act(async () => finishOld(savedPlan))
    expect(screen.getByRole('heading', { name: 'Healthy Rice Leaf' })).toBeInTheDocument()
    expect(screen.getByText('Keep monitoring your healthy rice leaf.')).toBeInTheDocument()
    expect(screen.queryByText(savedPlan.advice.summary)).not.toBeInTheDocument()
  })
  it('renders candidate metrics as publisher-reported with their source and provenance', () => {
    render(<DiseaseModelMetrics metrics={{ best_val_macro_f1: 0.9609, test_accuracy: null, publisher_evaluation: { accuracy: 0.9709, macro_f1: 0.9473, sample_count: 3984, source_url: 'https://example.com/model/evaluation', provenance: 'Evaluation supplied by the model publisher.' }, note: 'Independent testing is pending.' }} />)
    const evaluation = screen.getByRole('generic', { name: 'Publisher-reported model evaluation' })
    expect(within(evaluation).getByText('97.09%')).toBeInTheDocument()
    expect(within(evaluation).getByText('0.947')).toBeInTheDocument()
    expect(within(evaluation).getByText(/3,984 images/)).toBeInTheDocument()
    expect(within(evaluation).getByText('These figures are reported by the model publisher, not independently verified here.')).toBeInTheDocument()
    expect(within(evaluation).getByRole('link', { name: 'View publisher’s evaluation ↗' })).toHaveAttribute('href', 'https://example.com/model/evaluation')
    expect(screen.getByText('0.961')).toBeInTheDocument()
    expect(screen.getByText('Independent testing is pending.')).toBeInTheDocument()
    expect(screen.queryByText('0.804')).not.toBeInTheDocument()
  })
  it('distinguishes the locally reproduced publisher test split from external field validation', () => {
    render(<DiseaseModelMetrics metrics={{ status: 'reproduced_publisher_test_split', test_accuracy: 0.9706325, test_macro_f1: 0.945073, sample_count: 3984, caveat: 'This is one source dataset split, not independent field accuracy.' }} />)
    const evaluation = screen.getByRole('generic', { name: 'Locally reproduced model evaluation' })
    expect(within(evaluation).getByText(/publisher’s fixed test split/)).toBeInTheDocument()
    expect(within(evaluation).getByText('97.06%')).toBeInTheDocument()
    expect(within(evaluation).getByText('0.945')).toBeInTheDocument()
    expect(within(evaluation).getByText(/does not establish accuracy on independent field photos/)).toBeInTheDocument()
    expect(screen.getByText('This is one source dataset split, not independent field accuracy.')).toBeInTheDocument()
  })
  it('omits invalid publisher numbers and unsafe evaluation links', () => {
    render(<DiseaseModelMetrics metrics={{ publisher_evaluation: { accuracy: 0.97, macro_f1: NaN, sample_count: -1, source_url: 'javascript:alert(1)' } }} />)
    expect(screen.getByText('97.00%')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByText(/Publisher-reported macro F1/)).not.toBeInTheDocument()
    expect(screen.queryByText(/-1 images/)).not.toBeInTheDocument()
  })
  it('uses the active metadata classes without assuming a particular class count', async () => {
    api.mockImplementationOnce(async () => ({ ...metadata, classes: ['Brown Spot', 'Healthy Rice Leaf', 'Newly Supported Class'], metrics: { note: 'Candidate evaluation is pending.' } }))
    render(<DiseaseDetection />)
    expect(await screen.findByText('Supported classes: Brown Spot, Healthy Rice Leaf, Newly Supported Class')).toBeInTheDocument()
    expect(screen.getByText('Candidate evaluation is pending.')).toBeInTheDocument()
  })
})
