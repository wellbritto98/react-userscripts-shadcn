import { PopmundoUtilsDemo } from "@/components/popmundo-utils-demo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function App() {
  return (
    <Card className="fixed bottom-4 right-4 z-[2147483647] w-72">
      <CardHeader>
        <CardTitle>React Userscript</CardTitle>
      </CardHeader>
      <CardContent>
        <PopmundoUtilsDemo>
          <Button>Clique aqui</Button>
        </PopmundoUtilsDemo>
      </CardContent>
    </Card>
  );
}

export default App;
