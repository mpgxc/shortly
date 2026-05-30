import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'

import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { getErrorMessage, useLinksStore } from '@/store/use-links-store'

const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .min(1, 'Informe uma url.')
    .url('Informe uma url válida.')
    .refine((value) => /^https?:\/\//i.test(value), {
      message: 'A url deve começar com http:// ou https://.',
    }),
})

type CreateLinkForm = z.infer<typeof createLinkSchema>

export function NewLinkForm() {
  const createLink = useLinksStore((state) => state.createLink)
  const isCreating = useLinksStore((state) => state.isCreating)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateLinkForm>({
    resolver: zodResolver(createLinkSchema),
  })

  async function handleCreateLink({ originalUrl }: CreateLinkForm) {
    try {
      const link = await createLink(originalUrl)
      toast.success(`Link criado: brev.ly/${link.shortUrl}`)
      reset()
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível criar o link.'))
    }
  }

  return (
    <Card className="flex flex-col gap-6">
      <h2 className="text-lg font-bold text-gray-600">Novo link</h2>

      <form
        onSubmit={handleSubmit(handleCreateLink)}
        className="flex flex-col gap-4"
      >
        <Input
          label="Link original"
          placeholder="www.exemplo.com.br"
          error={errors.originalUrl?.message}
          {...register('originalUrl')}
        />

        <Input
          label="Link encurtado"
          prefix="brev.ly/"
          placeholder="gerado automaticamente"
          disabled
          title="O encurtamento é gerado automaticamente pelo servidor."
        />

        <Button type="submit" isLoading={isCreating} className="mt-2">
          Salvar link
        </Button>
      </form>
    </Card>
  )
}
