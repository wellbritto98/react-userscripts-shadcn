import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function App() {
  return (
    <Card className="ppm:fixed ppm:bottom-4 ppm:right-4 ppm:z-[2147483647] ppm:w-72">
      <CardHeader>
        <CardTitle>React Userscript</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={() => alert("Olá!")}>Clique aqui</Button>
      </CardContent>
    </Card>
  );
}

export default App;
