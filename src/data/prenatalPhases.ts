export const prenatalPhases = [
  { id: 'ovulation', title: 'Ovulação', en: 'Ovulation', detail: 'O ovário libera um óvulo, que pode ser captado pela tuba uterina. Ainda não existe embrião.', english: 'An ovary releases an egg, which may enter the fallopian tube. There is no embryo yet.' },
  { id: 'fertilization', title: 'Fecundação', en: 'Fertilization', detail: 'A união do óvulo com o espermatozoide geralmente acontece na tuba uterina. A célula formada começa a se dividir.', english: 'Egg and sperm usually unite in the fallopian tube. The resulting cell begins dividing.' },
  { id: 'implantation', title: 'Implantação', en: 'Implantation', detail: 'O conjunto de células chega ao útero e se fixa em seu revestimento. A imagem amplia uma estrutura microscópica.', english: 'The cluster of cells reaches the uterus and attaches to its lining. The image magnifies a microscopic structure.' },
  { id: 'embryo', title: 'Fase embrionária', en: 'Embryonic stage', detail: 'As estruturas que darão origem aos órgãos e membros estão se formando. A aparência muda rapidamente nesta fase.', english: 'Structures that will become organs and limbs are developing. Appearance changes rapidly during this stage.' },
  { id: 'fetus-early', title: 'Desenvolvimento fetal', en: 'Fetal development', detail: 'As estruturas do corpo continuam a crescer e amadurecer. Esta imagem representa a fase de forma geral, não uma semana específica.', english: 'Body structures continue growing and maturing. This image represents the general stage, not a specific week.' },
  { id: 'fetus-late', title: 'Crescimento e maturação', en: 'Growth and maturation', detail: 'O bebê ganha volume enquanto os órgãos continuam amadurecendo. O ritmo e a aparência variam entre gestações.', english: 'The baby grows while organs continue maturing. Growth and appearance vary between pregnancies.' },
] as const;

// Gestational weeks are counted from the last menstrual period, not fertilization.
// These are broad artwork groups, never week-specific anatomy or medical dating.
export function prenatalPhaseForWeek(week: number) {
  if (!Number.isFinite(week) || week < 4) return 'ovulation';
  if (week < 5) return 'implantation';
  if (week < 11) return 'embryo';
  if (week < 27) return 'fetus-early';
  return 'fetus-late';
}