import ir.gov.tax.tpis.sdk.algorithms.VerhoeffAlgorithm;

// Executes the supplied Java SDK check-digit algorithm against independent
// assembly of its TaxIdProviderImpl representation. Synthetic identities only.
public class TaxIdReference {
    public static void main(String[] args) {
        String memory = args[0];
        long serial = Long.parseLong(args[1]);
        long day = Long.parseLong(args[2]);
        StringBuilder numericMemory = new StringBuilder();
        for (char character : memory.toCharArray()) {
            numericMemory.append(Character.isDigit(character)
                ? String.valueOf(character) : String.valueOf((int) character));
        }
        String control = numericMemory + String.format("%06d%012d", day, serial);
        System.out.println(memory + String.format("%05X%010X", day, serial)
            + new VerhoeffAlgorithm().generateCheckDigit(control));
    }
}
