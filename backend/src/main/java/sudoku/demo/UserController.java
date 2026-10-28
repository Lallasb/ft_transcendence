package sudoku.demo;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class UserController
{
    @RequestMapping("/lalla")
    @ResponseBody
    public String welcom()
    {
        return "Welcom Lallla!!!!!!!!!!!!!!!!!!!!!!!!!";
    }
}