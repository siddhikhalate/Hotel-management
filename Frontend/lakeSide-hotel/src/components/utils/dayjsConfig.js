import dayjs from "dayjs"
import customParseFormat from "dayjs/plugin/customParseFormat"
import isSameOrBefore from "dayjs/plugin/isSameOrBefore"
import advancedFormat from "dayjs/plugin/advancedFormat"

dayjs.extend(customParseFormat)
dayjs.extend(isSameOrBefore)
dayjs.extend(advancedFormat)

export default dayjs
