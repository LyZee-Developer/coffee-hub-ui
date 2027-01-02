import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { useListPaging } from '~/composables/useListPaging'

function numbersUpTo(last: number): number[] {
  return Array.from({ length: last }, (_, index) => index + 1)
}

describe('useListPaging', () => {
  it('shows 10 rows by default and the rest on the next page', () => {
    const { shownPage, showPage } = useListPaging(() => numbersUpTo(12), () => '')
    expect(shownPage.value.content).toEqual(numbersUpTo(10))
    showPage(1)
    expect(shownPage.value.content).toEqual([11, 12])
    expect(shownPage.value.totalPages).toBe(2)
  })

  it('goes back to the first page when the number of rows changes', () => {
    const { shownPage, showPage, changePageSize } = useListPaging(() => numbersUpTo(45), () => '')
    showPage(3)
    changePageSize(20)
    expect(shownPage.value.page).toBe(0)
    expect(shownPage.value.content).toHaveLength(20)
  })

  it('goes back to the first page when the search changes', async () => {
    const searchText = ref('')
    const { shownPage, showPage } = useListPaging(() => numbersUpTo(30), () => searchText.value)
    showPage(2)
    searchText.value = 'cashier'
    await nextTick()
    expect(shownPage.value.page).toBe(0)
  })

  it('shows the page before when the only row of the last page is removed', () => {
    const items = ref(numbersUpTo(11))
    const { shownPage, showPage } = useListPaging(() => items.value, () => '')
    showPage(1)
    items.value = numbersUpTo(10)
    expect(shownPage.value.page).toBe(0)
    expect(shownPage.value.content).toHaveLength(10)
  })

  it('has an empty first page when there are no rows', () => {
    const { shownPage } = useListPaging(() => [], () => '')
    expect(shownPage.value).toMatchObject({ content: [], page: 0, totalElements: 0 })
  })
})
