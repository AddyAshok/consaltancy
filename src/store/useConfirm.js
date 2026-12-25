import { create } from 'zustand'

export const useConfirm = create(() => ({ request: null }))

/** Opens the shared confirm dialog; resolves to true or false. */
export const confirm = (options) =>
  new Promise((resolve) => {
    useConfirm.setState({
      request: {
        ...options,
        close: (answer) => {
          useConfirm.setState({ request: null })
          resolve(answer)
        },
      },
    })
  })
