namespace BlaaBogAPI.Models;

public class Class
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Year { get; set; }
    public ICollection<User> Users { get; set; } = new List<User>();
}
